import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { verifyPassword } from '@/lib/password'
import { idParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { transferAdminRole, SingleAdminError, isSingleAdminDbError } from '@/lib/admin-rules'
import { logModification } from '@/lib/audit-log'

const transfertSchema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe requis').max(128),
})

/**
 * POST /api/utilisateurs/[id]/transfert-admin (ADMIN ONLY)
 * Transfère le rôle d'administrateur à l'utilisateur [id].
 * L'admin actuel redevient simple utilisateur : il n'y a jamais qu'un seul admin.
 */
export const POST = withAdmin<{ id: string }>(async (request: NextRequest, { params }, session) => {
  const paramsValidation = validateRouteParams(await params, idParamSchema)
  if (paramsValidation.success === false) return paramsValidation.response

  const body = await validateRequestBody(request, transfertSchema)
  if (body.success === false) return body.response

  try {
    const admin = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: session.userId },
      select: { mot_de_passe: true },
    })
    if (!admin || !(await verifyPassword(body.data.currentPassword, admin.mot_de_passe))) {
      return apiError('Mot de passe incorrect', 401)
    }

    const cible = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: paramsValidation.data.id },
      select: { id_utilisateur: true, nom: true },
    })
    if (!cible) return apiError('Utilisateur non trouvé', 404)

    await transferAdminRole(prisma, session.userId, cible.id_utilisateur)

    await logModification({
      userId: session.userId,
      action: 'UPDATE',
      entite: 'utilisateur',
      idEntite: cible.id_utilisateur,
      nomEntite: cible.nom,
      details: { champs: ['role'], avant: { role: 'user' }, apres: { role: 'admin' } },
    })

    return apiSuccess(
      { nouvelAdmin: cible.id_utilisateur },
      `${cible.nom} est désormais l'administrateur. Vous êtes redevenu utilisateur.`
    )
  } catch (error) {
    if (error instanceof SingleAdminError) return apiError(error.message, 409)
    if (isSingleAdminDbError(error)) return apiError('Un seul administrateur est autorisé', 409)
    console.error('Erreur POST /api/utilisateurs/[id]/transfert-admin:', error)
    return apiError('Erreur lors du transfert du rôle administrateur', 500)
  }
})

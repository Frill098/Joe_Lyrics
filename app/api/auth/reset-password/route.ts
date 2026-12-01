import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { validateRequestBody } from '@/lib/validation-utils'
import { passwordSchema } from '@/lib/validations'
import { hashPassword } from '@/lib/password'
import { consumePasswordResetToken } from '@/lib/password-reset'

const schema = z.object({
  token: z.string().min(20).max(200),
  motDePasse: passwordSchema,
})

// POST /api/auth/reset-password (PUBLIC, jeton requis)
export async function POST(request: NextRequest) {
  const body = await validateRequestBody(request, schema)
  if (body.success === false) return body.response

  try {
    const userId = await consumePasswordResetToken(prisma, body.data.token)
    if (!userId) {
      return apiError('Ce lien est invalide ou a expiré. Faites une nouvelle demande.', 400)
    }

    await prisma.$transaction([
      prisma.utilisateur.update({
        where: { id_utilisateur: userId },
        data: { mot_de_passe: await hashPassword(body.data.motDePasse) },
      }),
      // Les autres liens envoyés auparavant ne servent plus
      prisma.passwordResetToken.deleteMany({ where: { id_utilisateur: userId, used_at: null } }),
    ])

    return apiSuccess(null, 'Mot de passe modifié')
  } catch (error) {
    console.error('Erreur POST /api/auth/reset-password:', error)
    return apiError('Erreur lors de la réinitialisation du mot de passe', 500)
  }
}

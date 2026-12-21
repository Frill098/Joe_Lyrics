import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'
import { hashPassword, verifyPassword } from '@/lib/password'
import { idParamSchema, utilisateurUpdateSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification, getChangedFields } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendEmail, emailChangedEmail } from '@/lib/email'
import { sendVerificationEmail } from '@/lib/email-verification'

// GET /api/utilisateurs/[id] - Récupérer un utilisateur par ID (OWNER OR ADMIN)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return apiError('Non authentifié', 401)
  }

  try {
    const { id } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    // Vérifier les permissions
    const canView = await canModifyResource(validation.data.id)
    if (!canView) {
      return apiError('Accès refusé', 403)
    }

    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: validation.data.id },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        bio: true,
        photo_profil: true,
        date_inscription: true,
        commentaires: {
          include: {
            chanson: {
              select: {
                titre: true,
                slug: true
              }
            }
          },
          orderBy: { date_commentaire: 'desc' },
          take: 10
        },
        favoris: {
          orderBy: { date_ajout: 'desc' },
          take: 50
        },
        abonnements: {
          include: {
            artiste: {
              select: {
                nom: true,
                slug: true,
                photo: true
              }
            }
          }
        }
      }
    })

    if (!utilisateur) {
      return apiError('Utilisateur non trouvé', 404)
    }

    return apiSuccess(utilisateur)
  } catch (error) {
    console.error('Erreur GET /api/utilisateurs/[id]:', error)
    return apiError('Erreur lors de la récupération de l\'utilisateur', 500)
  }
}

// PUT /api/utilisateurs/[id] - Mettre à jour un utilisateur (OWNER OR ADMIN)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return apiError('Non authentifié', 401)
  }

  try {
    const session = await getServerSession(authOptions)
    const { id } = await params
    
    // Validation des paramètres de route
    const paramsValidation = validateRouteParams({ id }, idParamSchema)
    if (paramsValidation.success === false) {
      return paramsValidation.response
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(paramsValidation.data.id)
    if (!canModify) {
      return apiError('Accès refusé', 403)
    }

    // Récupérer l'état avant modification (sans le mot de passe)
    const utilisateurAvant = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: paramsValidation.data.id },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        bio: true,
        photo_profil: true,
        date_inscription: true
      }
    })

    if (!utilisateurAvant) {
      return apiError('Utilisateur non trouvé', 404)
    }

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, utilisateurUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const { motDePasse, currentPassword, ...profileFields } = bodyValidation.data
    const data: Prisma.UtilisateurUpdateInput = {}

    // Copier uniquement les champs définis (pas undefined)
    if (profileFields.nom          !== undefined) data.nom          = profileFields.nom
    if (profileFields.email        !== undefined) data.email        = profileFields.email
    if (profileFields.bio          !== undefined) data.bio          = profileFields.bio
    if (profileFields.photo_profil !== undefined) data.photo_profil = profileFields.photo_profil

    // Le rôle ne se modifie jamais ici (règle « un seul admin ») :
    // voir POST /api/utilisateurs/[id]/transfert-admin

    // Changement de mot de passe ou d'email : le mot de passe actuel est exigé
    const emailChanged = data.email !== undefined && data.email !== utilisateurAvant.email
    if (motDePasse || emailChanged) {
      if (!currentPassword) {
        return apiError('Mot de passe actuel requis', 400)
      }

      const user = await prisma.utilisateur.findUnique({
        where: { id_utilisateur: paramsValidation.data.id },
        select: { mot_de_passe: true }
      })

      if (!user) {
        return apiError('Utilisateur non trouvé', 404)
      }

      const isValid = await verifyPassword(currentPassword, user.mot_de_passe)

      if (!isValid) {
        return apiError('Mot de passe actuel incorrect', 401)
      }

      if (motDePasse) {
        data.mot_de_passe = await hashPassword(motDePasse)
      }
      // La nouvelle adresse doit être confirmée à son tour
      if (emailChanged) {
        data.email_verifie_le = null
      }
    }

    if (Object.keys(data).length === 0) {
      return apiError('Aucun champ à mettre à jour', 400)
    }

    const utilisateur = await prisma.utilisateur.update({
      where: { id_utilisateur: paramsValidation.data.id },
      data,
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        bio: true,
        photo_profil: true,
        date_inscription: true
      }
    })

    // Prévenir l'ancienne adresse : si le compte est piraté, le vrai titulaire est alerté (SEC-13)
    if (emailChanged) {
      try {
        await sendEmail({ to: utilisateurAvant.email, ...emailChangedEmail(utilisateurAvant.nom, utilisateur.email) })
        await sendVerificationEmail(prisma, utilisateur)
      } catch (error) {
        // L'email est déjà modifié : on ne fait pas échouer la requête, mais l'incident est tracé
        console.error("Avertissement de changement d'email non envoyé:", error)
      }
    }

    // Journaliser la modification (sans le mot de passe)
    if (session?.user?.id) {
      const champsModifies = getChangedFields(utilisateurAvant, utilisateur)
      // Ajouter une note si le mot de passe a été changé
      if (motDePasse) {
        champsModifies.champs.push('mot_de_passe')
      }
      
      await logModification({
        userId: parseInt(session.user.id),
        action: 'UPDATE',
        entite: 'utilisateur',
        idEntite: utilisateur.id_utilisateur,
        nomEntite: utilisateur.nom,
        details: {
          avant: champsModifies.avant,
          apres: champsModifies.apres,
          champs: champsModifies.champs
        }
      })
    }

    return apiSuccess(utilisateur, 'Utilisateur mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/utilisateurs/[id]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Utilisateur non trouvé', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Cet email est déjà utilisé', 409)
    }

    return apiError('Erreur lors de la mise à jour de l\'utilisateur', 500)
  }
}

// DELETE /api/utilisateurs/[id] - Supprimer un utilisateur (OWNER OR ADMIN)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return apiError('Non authentifié', 401)
  }

  try {
    const session = await getServerSession(authOptions)
    const { id } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    // Un admin ne peut pas supprimer son propre compte (un user normal le peut)
    if (
      session?.user?.id &&
      parseInt(session.user.id) === validation.data.id &&
      session.user.role === 'admin'
    ) {
      return apiError('Un administrateur ne peut pas supprimer son propre compte', 403)
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(validation.data.id)
    if (!canModify) {
      return apiError('Accès refusé', 403)
    }

    // Récupérer l'utilisateur avant suppression
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: validation.data.id },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true
      }
    })

    if (!utilisateur) {
      return apiError('Utilisateur non trouvé', 404)
    }

    await prisma.utilisateur.delete({
      where: { id_utilisateur: validation.data.id }
    })

    // Journaliser la suppression
    if (session?.user?.id) {
      await logModification({
        userId: parseInt(session.user.id),
        action: 'DELETE',
        entite: 'utilisateur',
        idEntite: utilisateur.id_utilisateur,
        nomEntite: utilisateur.nom,
        details: {
          email: utilisateur.email,
          role: utilisateur.role,
          date_inscription: utilisateur.date_inscription
        }
      })
    }

    return apiSuccess({ message: 'Utilisateur supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/utilisateurs/[id]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Utilisateur non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'utilisateur', 500)
  }
}

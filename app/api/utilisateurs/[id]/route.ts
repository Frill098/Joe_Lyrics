import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'
import { hashPassword } from '@/lib/password'
import { utilisateurUpdateWithPasswordSchema, idParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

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
          orderBy: { date_ajout: 'desc' }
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

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, utilisateurUpdateWithPasswordSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const { motDePasse, ...rest } = bodyValidation.data as any
    const data: any = { ...rest }
    
    // Si changement de mot de passe, vérifier l'ancien
    if (motDePasse) {
      const { currentPassword } = bodyValidation.data as any
      
      if (!currentPassword) {
        return apiError('Le mot de passe actuel est requis', 400)
      }

      // Récupérer l'utilisateur pour vérifier le mot de passe
      const user = await prisma.utilisateur.findUnique({
        where: { id_utilisateur: paramsValidation.data.id }
      })

      if (!user) {
        return apiError('Utilisateur non trouvé', 404)
      }

      // Vérifier le mot de passe actuel
      const { verifyPassword } = await import('@/lib/password')
      const isValid = await verifyPassword(currentPassword, user.mot_de_passe)
      
      if (!isValid) {
        return apiError('Mot de passe actuel incorrect', 401)
      }

      // Hash du nouveau mot de passe
      data.mot_de_passe = await hashPassword(motDePasse)
    }

    const utilisateur = await prisma.utilisateur.update({
      where: { id_utilisateur: paramsValidation.data.id },
      data,
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true
      }
    })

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
    const { id } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(validation.data.id)
    if (!canModify) {
      return apiError('Accès refusé', 403)
    }

    await prisma.utilisateur.delete({
      where: { id_utilisateur: validation.data.id }
    })

    return apiSuccess({ message: 'Utilisateur supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/utilisateurs/[id]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Utilisateur non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'utilisateur', 500)
  }
}

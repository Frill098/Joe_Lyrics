import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'
import { commentaireUpdateSchema, idParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/commentaires/[id] - Récupérer un commentaire par ID (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    const commentaire = await prisma.commentaire.findUnique({
      where: { id_commentaire: validation.data.id },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        },
        chanson: {
          select: {
            id_chanson: true,
            titre: true,
            slug: true
          }
        }
      }
    })

    if (!commentaire) {
      return apiError('Commentaire non trouvé', 404)
    }

    return apiSuccess(commentaire)
  } catch (error) {
    console.error('Erreur GET /api/commentaires/[id]:', error)
    return apiError('Erreur lors de la récupération du commentaire', 500)
  }
}

// PUT /api/commentaires/[id] - Mettre à jour un commentaire (OWNER OR ADMIN)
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

    // Récupérer le commentaire
    const commentaire = await prisma.commentaire.findUnique({
      where: { id_commentaire: paramsValidation.data.id }
    })

    if (!commentaire) {
      return apiError('Commentaire non trouvé', 404)
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(commentaire.id_utilisateur)
    if (!canModify) {
      return apiError('Accès refusé', 403)
    }

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, commentaireUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const updated = await prisma.commentaire.update({
      where: { id_commentaire: paramsValidation.data.id },
      data: bodyValidation.data,
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      }
    })

    return apiSuccess(updated, 'Commentaire mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/commentaires/[id]:', error)
    return apiError('Erreur lors de la mise à jour du commentaire', 500)
  }
}

// DELETE /api/commentaires/[id] - Supprimer un commentaire (OWNER OR ADMIN)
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

    // Récupérer le commentaire
    const commentaire = await prisma.commentaire.findUnique({
      where: { id_commentaire: validation.data.id }
    })

    if (!commentaire) {
      return apiError('Commentaire non trouvé', 404)
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(commentaire.id_utilisateur)
    if (!canModify) {
      return apiError('Accès refusé', 403)
    }

    await prisma.commentaire.delete({
      where: { id_commentaire: validation.data.id }
    })

    return apiSuccess({ message: 'Commentaire supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/commentaires/[id]:', error)
    return apiError('Erreur lors de la suppression du commentaire', 500)
  }
}

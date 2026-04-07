import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { commentaireSchema, commentaireQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/commentaires - Liste tous les commentaires (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, commentaireQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { chanson_id, utilisateur_id, limit } = validation.data

    const where: any = {}
    
    if (chanson_id) {
      where.id_chanson = chanson_id
    }
    
    if (utilisateur_id) {
      where.id_utilisateur = utilisateur_id
    }

    const commentaires = await prisma.commentaire.findMany({
      where,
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
      },
      take: limit,
      orderBy: { date_commentaire: 'desc' }
    })

    return apiSuccess(commentaires)
  } catch (error) {
    console.error('Erreur GET /api/commentaires:', error)
    return apiError('Erreur lors de la récupération des commentaires', 500)
  }
}

// POST /api/commentaires - Créer un nouveau commentaire (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, commentaireSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_utilisateur, id_chanson, contenu } = validation.data

    const commentaire = await prisma.commentaire.create({
      data: {
        id_utilisateur,
        id_chanson,
        contenu
      },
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

    return apiSuccess(commentaire, 'Commentaire créé avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/commentaires:', error)
    
    if (error.code === 'P2003') {
      return apiError('L\'utilisateur ou la chanson spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de la création du commentaire', 500)
  }
})

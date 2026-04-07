import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { abonnementSchema, abonnementQuerySchema, abonnementDeleteSchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/abonnements - Liste tous les abonnements d'un utilisateur (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, abonnementQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { utilisateur_id, artiste_id } = validation.data

    const where: any = {}
    
    if (utilisateur_id) {
      where.id_utilisateur = utilisateur_id
    }
    
    if (artiste_id) {
      where.id_artiste = artiste_id
    }

    const abonnements = await prisma.abonnement.findMany({
      where,
      include: {
        artiste: {
          select: {
            id_artiste: true,
            nom: true,
            slug: true,
            photo: true
          }
        },
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      },
      orderBy: { date_abonnement: 'desc' }
    })

    return apiSuccess(abonnements)
  } catch (error) {
    console.error('Erreur GET /api/abonnements:', error)
    return apiError('Erreur lors de la récupération des abonnements', 500)
  }
}

// POST /api/abonnements - S'abonner à un artiste (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, abonnementSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_utilisateur, id_artiste } = validation.data

    // Vérifier si l'abonnement existe déjà
    const existant = await prisma.abonnement.findFirst({
      where: {
        id_utilisateur,
        id_artiste
      }
    })

    if (existant) {
      return apiError('Vous êtes déjà abonné à cet artiste', 409)
    }

    const abonnement = await prisma.abonnement.create({
      data: {
        id_utilisateur,
        id_artiste
      },
      include: {
        artiste: {
          select: {
            id_artiste: true,
            nom: true,
            slug: true,
            photo: true
          }
        }
      }
    })

    return apiSuccess(abonnement, 'Abonnement créé avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/abonnements:', error)
    
    if (error.code === 'P2003') {
      return apiError('L\'utilisateur ou l\'artiste spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de la création de l\'abonnement', 500)
  }
})

// DELETE /api/abonnements - Se désabonner d'un artiste (AUTH REQUIRED)
export const DELETE = withAuth(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, abonnementDeleteSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { utilisateur_id, artiste_id } = validation.data

    const abonnement = await prisma.abonnement.findFirst({
      where: {
        id_utilisateur: utilisateur_id,
        id_artiste: artiste_id
      }
    })

    if (!abonnement) {
      return apiError('Abonnement non trouvé', 404)
    }

    await prisma.abonnement.delete({
      where: { id_abonnement: abonnement.id_abonnement }
    })

    return apiSuccess({ message: 'Désabonnement réussi' })
  } catch (error) {
    console.error('Erreur DELETE /api/abonnements:', error)
    return apiError('Erreur lors du désabonnement', 500)
  }
})

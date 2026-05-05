import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { ecouteSchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { z } from 'zod'

const ecouteQuerySchema = z.object({
  utilisateur_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  chanson_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
})

// GET /api/ecoutes - Liste les écoutes (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, ecouteQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { utilisateur_id, chanson_id, limit } = validation.data

    const where: any = {}
    
    if (utilisateur_id) {
      where.id_utilisateur = utilisateur_id
    }
    
    if (chanson_id) {
      where.id_chanson = chanson_id
    }

    const ecoutes = await prisma.ecoute.findMany({
      where,
      include: {
        chanson: {
          include: {
            artiste: {
              select: {
                nom: true,
                slug: true
              }
            }
          }
        },
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      },
      take: limit,
      orderBy: { date_ecoute: 'desc' }
    })

    return apiSuccess(ecoutes)
  } catch (error) {
    console.error('Erreur GET /api/ecoutes:', error)
    return apiError('Erreur lors de la récupération des écoutes', 500)
  }
}

// POST /api/ecoutes - Enregistrer une écoute (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, ecouteSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_utilisateur, id_chanson } = validation.data

    const ecoute = await prisma.ecoute.create({
      data: {
        id_utilisateur,
        id_chanson
      },
      include: {
        chanson: {
          select: {
            titre: true,
            slug: true
          }
        }
      }
    })

    return apiSuccess(ecoute, 'Écoute enregistrée avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/ecoutes:', error)
    
    if (error.code === 'P2003') {
      return apiError('L\'utilisateur ou la chanson spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de l\'enregistrement de l\'écoute', 500)
  }
})

// DELETE /api/ecoutes - Vider l'historique d'écoute (AUTH REQUIRED)
export const DELETE = withAuth(async (request: NextRequest, session: any) => {
  try {
    const userId = session.user.id

    // Supprimer toutes les écoutes de l'utilisateur
    const result = await prisma.ecoute.deleteMany({
      where: {
        id_utilisateur: userId
      }
    })

    return apiSuccess(
      { count: result.count },
      `${result.count} écoute${result.count > 1 ? 's' : ''} supprimée${result.count > 1 ? 's' : ''}`,
      200
    )
  } catch (error: any) {
    console.error('Erreur DELETE /api/ecoutes:', error)
    return apiError('Erreur lors de la suppression de l\'historique', 500)
  }
})

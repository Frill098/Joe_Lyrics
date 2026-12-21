import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { formatZodErrors } from '@/lib/validations'
import { z } from 'zod'

// Schema de validation
const abonnementSchema = z.object({
  id_artiste: z.number().int().positive()
})

/**
 * GET /api/abonnements
 * Liste les abonnements de l'utilisateur connecté
 */
// Plafond de sécurité : un utilisateur n'a jamais autant d'abonnements en pratique
const MAX_SUBSCRIPTIONS = 200

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const abonnements = await prisma.abonnement.findMany({
      where: {
        id_utilisateur: parseInt(session.user.id)
      },
      include: {
        artiste: {
          select: {
            id_artiste: true,
            nom: true,
            slug: true,
            photo: true,
            _count: {
              select: {
                albums: true,
                chansons: true
              }
            }
          }
        }
      },
      orderBy: {
        date_abonnement: 'desc'
      },
      take: MAX_SUBSCRIPTIONS
    })

    return apiSuccess(abonnements)
  } catch (error) {
    console.error('Erreur GET /api/abonnements:', error)
    return apiError('Erreur lors de la récupération des abonnements', 500)
  }
}

/**
 * POST /api/abonnements
 * S'abonner à un artiste
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const body = await request.json()
    const validation = abonnementSchema.safeParse(body)

    if (!validation.success) {
      return apiError('Données invalides', 400, formatZodErrors(validation.error))
    }

    const { id_artiste } = validation.data

    // Vérifier que l'artiste existe
    const artiste = await prisma.artiste.findUnique({
      where: { id_artiste }
    })

    if (!artiste) {
      return apiError('Artiste non trouvé', 404)
    }

    // Vérifier si déjà abonné
    const existingAbonnement = await prisma.abonnement.findFirst({
      where: {
        id_utilisateur: parseInt(session.user.id),
        id_artiste
      }
    })

    if (existingAbonnement) {
      return apiError('Vous êtes déjà abonné à cet artiste', 409)
    }

    // Créer l'abonnement
    const abonnement = await prisma.abonnement.create({
      data: {
        id_utilisateur: parseInt(session.user.id),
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
  } catch (error: unknown) {
    console.error('Erreur POST /api/abonnements:', error)

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // DB-04 : la contrainte d'unicité a refusé le doublon (deux requêtes simultanées)
      if (error.code === 'P2002') {
        return apiError('Vous êtes déjà abonné à cet artiste', 409)
      }
      if (error.code === 'P2003') {
        return apiError('Artiste non trouvé', 404)
      }
    }

    return apiError('Erreur lors de la création de l\'abonnement', 500)
  }
}

/**
 * DELETE /api/abonnements
 * Se désabonner d'un artiste
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const body = await request.json()
    const validation = abonnementSchema.safeParse(body)

    if (!validation.success) {
      return apiError('Données invalides', 400, formatZodErrors(validation.error))
    }

    const { id_artiste } = validation.data

    // Trouver l'abonnement
    const abonnement = await prisma.abonnement.findFirst({
      where: {
        id_utilisateur: parseInt(session.user.id),
        id_artiste
      }
    })

    if (!abonnement) {
      return apiError('Abonnement non trouvé', 404)
    }

    // Supprimer l'abonnement
    await prisma.abonnement.delete({
      where: {
        id_abonnement: abonnement.id_abonnement
      }
    })

    return apiSuccess(null, 'Désabonnement réussi')
  } catch (error) {
    console.error('Erreur DELETE /api/abonnements:', error)
    return apiError('Erreur lors de la suppression de l\'abonnement', 500)
  }
}

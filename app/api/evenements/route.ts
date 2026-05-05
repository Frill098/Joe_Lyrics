import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { evenementSchema, evenementQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { notifyNewEvent } from '@/lib/notifications'

// GET /api/evenements - Liste tous les événements (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, evenementQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit, artiste_id, a_venir } = validation.data

    const where: any = {}

    if (a_venir === 'true') {
      where.date_evenement = {
        gte: new Date()
      }
    }

    const evenements = await prisma.evenement.findMany({
      where,
      include: {
        artistes: true
      },
      take: limit,
      orderBy: { date_evenement: 'asc' }
    })

    // Filtrer par artiste si nécessaire
    let evenementsFiltres = evenements
    if (artiste_id) {
      evenementsFiltres = evenements.filter(evt =>
        evt.artistes.some(a => a.id_artiste === artiste_id)
      )
    }

    return apiSuccess(evenementsFiltres)
  } catch (error) {
    console.error('Erreur GET /api/evenements:', error)
    return apiError('Erreur lors de la récupération des événements', 500)
  }
}

// POST /api/evenements - Créer un nouvel événement (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    
    // Validation avec Zod
    const validation = await validateRequestBody(request, evenementSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { titre, description, date_evenement, lieu, affiche, artiste_ids } = validation.data

    const evenement = await prisma.evenement.create({
      data: {
        titre,
        description,
        date_evenement: new Date(date_evenement),
        lieu,
        affiche,
        ...(artiste_ids && artiste_ids.length > 0 && {
          artistes: {
            connect: artiste_ids.map((id: number) => ({ id_artiste: id }))
          }
        })
      },
      include: {
        artistes: true
      }
    })

    // Journaliser la création
    if (session?.user?.id) {
      await logModification({
        userId: parseInt(session.user.id),
        action: 'CREATE',
        entite: 'evenement',
        idEntite: evenement.id_evenement,
        nomEntite: evenement.titre,
        details: {
          date_evenement: evenement.date_evenement,
          lieu: evenement.lieu,
          artistes: evenement.artistes.map(a => a.nom).join(', ')
        }
      })
    }

    // Notifier les abonnés des artistes participants
    if (artiste_ids && artiste_ids.length > 0) {
      await notifyNewEvent({
        artisteIds: artiste_ids,
        eventTitre: evenement.titre,
        eventId: evenement.id_evenement,
        eventDate: evenement.date_evenement,
        eventLieu: evenement.lieu
      })
    }

    return apiSuccess(evenement, 'Événement créé avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/evenements:', error)
    
    if (error.code === 'P2025') {
      return apiError('Un ou plusieurs artistes spécifiés n\'existent pas', 404)
    }

    return apiError('Erreur lors de la création de l\'événement', 500)
  }
})

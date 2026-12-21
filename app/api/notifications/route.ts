import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { formatZodErrors, notificationBatchSchema } from '@/lib/validations'
import { z } from 'zod'

// Schema de validation pour les paramètres de requête
const notificationsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(50).default(20),
  non_lues: z.enum(['true', 'false']).optional()
})

/**
 * GET /api/notifications
 * Liste les notifications de l'utilisateur connecté
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const { searchParams } = new URL(request.url)
    const validation = notificationsQuerySchema.safeParse({
      limit: searchParams.get('limit') || '20',
      non_lues: searchParams.get('non_lues') || undefined
    })

    if (!validation.success) {
      return apiError('Paramètres invalides', 400, formatZodErrors(validation.error))
    }

    const { limit, non_lues } = validation.data

    const where: any = {
      id_utilisateur: parseInt(session.user.id)
    }

    if (non_lues === 'true') {
      where.lu = false
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: {
        date_creation: 'desc'
      },
      take: limit
    })

    // Compter les notifications non lues
    const countNonLues = await prisma.notification.count({
      where: {
        id_utilisateur: parseInt(session.user.id),
        lu: false
      }
    })

    return apiSuccess({
      notifications,
      count_non_lues: countNonLues
    })
  } catch (error) {
    console.error('Erreur GET /api/notifications:', error)
    return apiError('Erreur lors de la récupération des notifications', 500)
  }
}

/**
 * PATCH /api/notifications
 * Marquer des notifications comme lues
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const parsed = notificationBatchSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return apiError('Données invalides', 400, formatZodErrors(parsed.error))
    }
    const { ids, tout_marquer } = parsed.data

    if (tout_marquer) {
      // Marquer toutes les notifications comme lues
      await prisma.notification.updateMany({
        where: {
          id_utilisateur: parseInt(session.user.id),
          lu: false
        },
        data: {
          lu: true
        }
      })

      return apiSuccess(null, 'Toutes les notifications ont été marquées comme lues')
    }

    if (!ids) {
      return apiError('IDs de notifications requis', 400)
    }

    // Marquer les notifications spécifiées comme lues
    await prisma.notification.updateMany({
      where: {
        id_notification: {
          in: ids
        },
        id_utilisateur: parseInt(session.user.id)
      },
      data: {
        lu: true
      }
    })

    return apiSuccess(null, 'Notifications marquées comme lues')
  } catch (error) {
    console.error('Erreur PATCH /api/notifications:', error)
    return apiError('Erreur lors de la mise à jour des notifications', 500)
  }
}

/**
 * DELETE /api/notifications
 * Supprimer des notifications
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const parsed = notificationBatchSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return apiError('Données invalides', 400, formatZodErrors(parsed.error))
    }
    const { ids, tout_supprimer } = parsed.data

    if (tout_supprimer) {
      // Supprimer toutes les notifications lues
      await prisma.notification.deleteMany({
        where: {
          id_utilisateur: parseInt(session.user.id),
          lu: true
        }
      })

      return apiSuccess(null, 'Toutes les notifications lues ont été supprimées')
    }

    if (!ids) {
      return apiError('IDs de notifications requis', 400)
    }

    // Supprimer les notifications spécifiées
    await prisma.notification.deleteMany({
      where: {
        id_notification: {
          in: ids
        },
        id_utilisateur: parseInt(session.user.id)
      }
    })

    return apiSuccess(null, 'Notifications supprimées')
  } catch (error) {
    console.error('Erreur DELETE /api/notifications:', error)
    return apiError('Erreur lors de la suppression des notifications', 500)
  }
}

import { prisma } from '@/lib/prisma'

/**
 * Types de notifications
 */
export enum TypeNotification {
  NOUVEL_ALBUM = 'NOUVEL_ALBUM',
  NOUVELLE_CHANSON = 'NOUVELLE_CHANSON',
  NOUVEL_EVENEMENT = 'NOUVEL_EVENEMENT',
  NOUVEAU_COMMENTAIRE = 'NOUVEAU_COMMENTAIRE',
  SYSTEME = 'SYSTEME'
}

/**
 * Interface pour créer une notification
 */
interface CreateNotificationParams {
  userId: number
  type: TypeNotification
  titre: string
  message: string
  lien?: string
}

/**
 * Créer une notification pour un utilisateur
 */
export async function createNotification(params: CreateNotificationParams) {
  try {
    const notification = await prisma.notification.create({
      data: {
        id_utilisateur: params.userId,
        type: params.type,
        titre: params.titre,
        message: params.message,
        lien: params.lien
      }
    })

    return notification
  } catch (error) {
    console.error('Erreur lors de la création de la notification:', error)
    return null
  }
}

/**
 * Notifier les abonnés d'un artiste
 */
export async function notifyArtistSubscribers(params: {
  artisteId: number
  artisteNom: string
  type: TypeNotification
  titre: string
  message: string
  lien?: string
}) {
  try {
    // Récupérer tous les abonnés de l'artiste
    const abonnements = await prisma.abonnement.findMany({
      where: {
        id_artiste: params.artisteId
      },
      select: {
        id_utilisateur: true
      }
    })

    if (abonnements.length === 0) {
      return { count: 0 }
    }

    // Créer une notification pour chaque abonné
    const notifications = await prisma.notification.createMany({
      data: abonnements.map(abonnement => ({
        id_utilisateur: abonnement.id_utilisateur,
        type: params.type,
        titre: params.titre,
        message: params.message,
        lien: params.lien
      }))
    })

    return { count: notifications.count }
  } catch (error) {
    console.error('Erreur lors de la notification des abonnés:', error)
    return { count: 0 }
  }
}

/**
 * Notifier lors de la création d'un nouvel album
 */
export async function notifyNewAlbum(params: {
  artisteId: number
  artisteNom: string
  albumTitre: string
  albumSlug: string
}) {
  return notifyArtistSubscribers({
    artisteId: params.artisteId,
    artisteNom: params.artisteNom,
    type: TypeNotification.NOUVEL_ALBUM,
    titre: `Nouvel album de ${params.artisteNom}`,
    message: `${params.artisteNom} vient de sortir un nouvel album : "${params.albumTitre}"`,
    lien: `/albums/${params.albumSlug}`
  })
}

/**
 * Notifier lors de la création d'une nouvelle chanson
 */
export async function notifyNewSong(params: {
  artisteId: number
  artisteNom: string
  chansonTitre: string
  chansonSlug: string
}) {
  return notifyArtistSubscribers({
    artisteId: params.artisteId,
    artisteNom: params.artisteNom,
    type: TypeNotification.NOUVELLE_CHANSON,
    titre: `Nouvelle chanson de ${params.artisteNom}`,
    message: `${params.artisteNom} vient de sortir une nouvelle chanson : "${params.chansonTitre}"`,
    lien: `/chansons/${params.chansonSlug}`
  })
}

/**
 * Notifier lors de la création d'un nouvel événement
 */
export async function notifyNewEvent(params: {
  artisteIds: number[]
  eventTitre: string
  eventId: number
  eventDate: Date
  eventLieu: string
}) {
  try {
    // Récupérer tous les abonnés des artistes participants
    const abonnements = await prisma.abonnement.findMany({
      where: {
        id_artiste: {
          in: params.artisteIds
        }
      },
      include: {
        artiste: {
          select: {
            nom: true
          }
        }
      }
    })

    if (abonnements.length === 0) {
      return { count: 0 }
    }

    // Grouper par utilisateur pour éviter les doublons
    const userIds = [...new Set(abonnements.map(a => a.id_utilisateur))]

    // Formater la date
    const dateFormatted = params.eventDate.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })

    // Créer une notification pour chaque utilisateur unique
    const notifications = await prisma.notification.createMany({
      data: userIds.map(userId => ({
        id_utilisateur: userId,
        type: TypeNotification.NOUVEL_EVENEMENT,
        titre: `Nouvel événement : ${params.eventTitre}`,
        message: `Un événement auquel participe un artiste que vous suivez : ${params.eventTitre} - ${dateFormatted} à ${params.eventLieu}`,
        lien: `/evenements/${params.eventId}`
      }))
    })

    return { count: notifications.count }
  } catch (error) {
    console.error('Erreur lors de la notification du nouvel événement:', error)
    return { count: 0 }
  }
}

/**
 * Nettoyer les anciennes notifications (> 30 jours et lues)
 */
export async function cleanOldNotifications() {
  try {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const result = await prisma.notification.deleteMany({
      where: {
        lu: true,
        date_creation: {
          lt: thirtyDaysAgo
        }
      }
    })

    return { count: result.count }
  } catch (error) {
    console.error('Erreur lors du nettoyage des notifications:', error)
    return { count: 0 }
  }
}

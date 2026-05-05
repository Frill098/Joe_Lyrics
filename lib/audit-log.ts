import { prisma } from '@/lib/prisma'

export type ActionType = 'CREATE' | 'UPDATE' | 'DELETE'
export type EntiteType = 'artiste' | 'chanson' | 'album' | 'article' | 'utilisateur' | 'evenement'

interface LogModificationParams {
  userId: number
  action: ActionType
  entite: EntiteType
  idEntite: number
  nomEntite: string
  details?: {
    avant?: any
    apres?: any
    champs?: string[]
    [key: string]: any
  }
}

/**
 * Journalise une modification dans l'historique admin
 * 
 * @param params - Paramètres de la modification
 * @returns L'entrée d'historique créée
 * 
 * @example
 * ```typescript
 * await logModification({
 *   userId: session.user.id,
 *   action: 'UPDATE',
 *   entite: 'artiste',
 *   idEntite: artiste.id_artiste,
 *   nomEntite: artiste.nom,
 *   details: {
 *     avant: { nom: 'Ancien nom', biographie: 'Ancienne bio' },
 *     apres: { nom: 'Nouveau nom', biographie: 'Nouvelle bio' },
 *     champs: ['nom', 'biographie']
 *   }
 * })
 * ```
 */
export async function logModification(params: LogModificationParams) {
  try {
    const historique = await prisma.historiqueModification.create({
      data: {
        id_utilisateur: params.userId,
        action: params.action,
        entite: params.entite,
        id_entite: params.idEntite,
        nom_entite: params.nomEntite,
        details: params.details ? JSON.stringify(params.details) : null
      },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true,
            email: true
          }
        }
      }
    })

    return historique
  } catch (error) {
    console.error('Erreur lors de la journalisation:', error)
    // Ne pas bloquer l'opération principale si la journalisation échoue
    return null
  }
}

/**
 * Récupère l'historique des modifications avec filtres
 * 
 * @param filters - Filtres optionnels
 * @returns Liste des modifications
 */
export async function getHistorique(filters?: {
  action?: ActionType
  entite?: EntiteType
  userId?: number
  idEntite?: number
  limit?: number
  offset?: number
  dateDebut?: Date
  dateFin?: Date
}) {
  const where: any = {}

  if (filters?.action) where.action = filters.action
  if (filters?.entite) where.entite = filters.entite
  if (filters?.userId) where.id_utilisateur = filters.userId
  if (filters?.idEntite) where.id_entite = filters.idEntite

  if (filters?.dateDebut || filters?.dateFin) {
    where.date_action = {}
    if (filters.dateDebut) where.date_action.gte = filters.dateDebut
    if (filters.dateFin) where.date_action.lte = filters.dateFin
  }

  const [historique, total] = await Promise.all([
    prisma.historiqueModification.findMany({
      where,
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true,
            email: true
          }
        }
      },
      orderBy: { date_action: 'desc' },
      take: filters?.limit || 50,
      skip: filters?.offset || 0
    }),
    prisma.historiqueModification.count({ where })
  ])

  return { historique, total }
}

/**
 * Récupère l'historique d'une entité spécifique
 * 
 * @param entite - Type d'entité
 * @param idEntite - ID de l'entité
 * @returns Liste des modifications de cette entité
 */
export async function getHistoriqueEntite(entite: EntiteType, idEntite: number) {
  return prisma.historiqueModification.findMany({
    where: {
      entite,
      id_entite: idEntite
    },
    include: {
      utilisateur: {
        select: {
          id_utilisateur: true,
          nom: true,
          email: true
        }
      }
    },
    orderBy: { date_action: 'desc' }
  })
}

/**
 * Supprime l'historique ancien (nettoyage)
 * 
 * @param joursAConserver - Nombre de jours à conserver (défaut: 365)
 * @returns Nombre d'entrées supprimées
 */
export async function cleanOldHistorique(joursAConserver: number = 365) {
  const dateLimit = new Date()
  dateLimit.setDate(dateLimit.getDate() - joursAConserver)

  const result = await prisma.historiqueModification.deleteMany({
    where: {
      date_action: {
        lt: dateLimit
      }
    }
  })

  return result.count
}

/**
 * Utilitaire pour comparer deux objets et extraire les champs modifiés
 * 
 * @param avant - Objet avant modification
 * @param apres - Objet après modification
 * @returns Objet contenant les champs modifiés avec leurs valeurs avant/après
 */
export function getChangedFields(avant: any, apres: any): {
  avant: Record<string, any>
  apres: Record<string, any>
  champs: string[]
} {
  const changed: string[] = []
  const avantValues: Record<string, any> = {}
  const apresValues: Record<string, any> = {}

  // Comparer tous les champs de l'objet "apres"
  for (const key in apres) {
    if (apres[key] !== avant[key]) {
      // Ignorer les champs techniques
      if (!['id', 'createdAt', 'updatedAt', 'date_creation', 'date_modification'].includes(key)) {
        changed.push(key)
        avantValues[key] = avant[key]
        apresValues[key] = apres[key]
      }
    }
  }

  return {
    avant: avantValues,
    apres: apresValues,
    champs: changed
  }
}

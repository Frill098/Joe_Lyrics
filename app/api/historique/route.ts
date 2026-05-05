import { NextRequest, NextResponse } from 'next/server'
import { withAdmin } from '@/lib/auth-middleware'
import { getHistorique, cleanOldHistorique } from '@/lib/audit-log'
import { apiSuccess, apiError } from '@/lib/api-response'
import { z } from 'zod'

const historiqueQuerySchema = z.object({
  action: z.enum(['CREATE', 'UPDATE', 'DELETE']).optional(),
  entite: z.enum(['artiste', 'chanson', 'album', 'article', 'utilisateur', 'evenement']).optional(),
  userId: z.string().regex(/^\d+$/).transform(Number).optional(),
  idEntite: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  dateDebut: z.string().optional(),
  dateFin: z.string().optional(),
})

// GET /api/historique - Liste l'historique des modifications (ADMIN ONLY)
export const GET = withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres
    const validation = historiqueQuerySchema.safeParse({
      action: searchParams.get('action') || undefined,
      entite: searchParams.get('entite') || undefined,
      userId: searchParams.get('userId') || undefined,
      idEntite: searchParams.get('idEntite') || undefined,
      limit: searchParams.get('limit') || undefined,
      page: searchParams.get('page') || undefined,
      dateDebut: searchParams.get('dateDebut') || undefined,
      dateFin: searchParams.get('dateFin') || undefined,
    })

    if (!validation.success) {
      return apiError('Paramètres invalides', 400)
    }

    const { action, entite, userId, idEntite, limit, page, dateDebut, dateFin } = validation.data

    // Calculer l'offset
    const itemsPerPage = limit || 20
    const currentPage = page || 1
    const offset = (currentPage - 1) * itemsPerPage

    // Convertir les dates si présentes
    const filters: any = {
      action,
      entite,
      userId,
      idEntite,
      limit: itemsPerPage,
      offset
    }

    if (dateDebut) {
      filters.dateDebut = new Date(dateDebut)
    }
    if (dateFin) {
      filters.dateFin = new Date(dateFin)
    }

    const { historique, total } = await getHistorique(filters)

    // Formater les données pour l'affichage
    const formattedHistorique = historique.map(h => ({
      id: h.id_historique,
      action: h.action,
      entite: h.entite,
      idEntite: h.id_entite,
      nomEntite: h.nom_entite,
      details: h.details ? JSON.parse(h.details as string) : null,
      dateAction: h.date_action,
      utilisateur: {
        id: h.utilisateur.id_utilisateur,
        nom: h.utilisateur.nom,
        email: h.utilisateur.email
      }
    }))

    return apiSuccess({
      historique: formattedHistorique,
      pagination: {
        total,
        page: currentPage,
        limit: itemsPerPage,
        totalPages: Math.ceil(total / itemsPerPage)
      }
    })
  } catch (error) {
    console.error('Erreur GET /api/historique:', error)
    return apiError('Erreur lors de la récupération de l\'historique', 500)
  }
})

// DELETE /api/historique - Nettoyer l'historique ancien (ADMIN ONLY)
export const DELETE = withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const joursStr = searchParams.get('jours')
    const jours = joursStr ? parseInt(joursStr) : 365

    if (isNaN(jours) || jours < 1) {
      return apiError('Le paramètre "jours" doit être un nombre positif', 400)
    }

    const count = await cleanOldHistorique(jours)

    return apiSuccess(
      { count },
      `${count} entrée${count > 1 ? 's' : ''} supprimée${count > 1 ? 's' : ''}`
    )
  } catch (error) {
    console.error('Erreur DELETE /api/historique:', error)
    return apiError('Erreur lors du nettoyage de l\'historique', 500)
  }
})

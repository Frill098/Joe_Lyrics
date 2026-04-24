import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { evenementUpdateSchema, idParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/evenements/[id] - Récupérer un événement par ID (PUBLIC)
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

    const evenement = await prisma.evenement.findUnique({
      where: { id_evenement: validation.data.id },
      include: {
        artistes: true
      }
    })

    if (!evenement) {
      return apiError('Événement non trouvé', 404)
    }

    return apiSuccess(evenement)
  } catch (error) {
    console.error('Erreur GET /api/evenements/[id]:', error)
    return apiError('Erreur lors de la récupération de l\'événement', 500)
  }
}

// PUT /api/evenements/[id] - Mettre à jour un événement (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params
    
    // Validation des paramètres de route
    const paramsValidation = validateRouteParams({ id }, idParamSchema)
    if (paramsValidation.success === false) {
      return paramsValidation.response
    }

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, evenementUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const { date_evenement, artiste_ids, ...rest } = bodyValidation.data
    const data: any = { ...rest }
    
    if (date_evenement) {
      data.date_evenement = new Date(date_evenement)
    }

    // Gérer la mise à jour des artistes
    if (artiste_ids) {
      data.artistes = {
        set: artiste_ids.map((id: number) => ({ id_artiste: id }))
      }
    }

    const evenement = await prisma.evenement.update({
      where: { id_evenement: paramsValidation.data.id },
      data,
      include: {
        artistes: true
      }
    })

    return apiSuccess(evenement, 'Événement mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/evenements/[id]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Événement non trouvé', 404)
    }

    return apiError('Erreur lors de la mise à jour de l\'événement', 500)
  }
})

// DELETE /api/evenements/[id] - Supprimer un événement (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const { id } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    await prisma.evenement.delete({
      where: { id_evenement: validation.data.id }
    })

    return apiSuccess({ message: 'Événement supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/evenements/[id]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Événement non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'événement', 500)
  }
})

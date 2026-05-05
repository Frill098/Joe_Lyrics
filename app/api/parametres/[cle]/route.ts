import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { z } from 'zod'

const updateParametreSchema = z.object({
  valeur: z.string(),
  label: z.string().optional(),
  description: z.string().optional(),
})

// GET /api/parametres/[cle] - Lire un paramètre (public)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ cle: string }> }
) {
  try {
    const { cle } = await params

    const parametre = await prisma.parametre.findUnique({
      where: { cle }
    })

    if (!parametre) {
      return apiError('Paramètre non trouvé', 404)
    }

    return apiSuccess(parametre)
  } catch (error) {
    console.error('Erreur GET /api/parametres/[cle]:', error)
    return apiError('Erreur lors de la récupération du paramètre', 500)
  }
}

// PATCH /api/parametres/[cle] - Modifier la valeur d'un paramètre (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ cle: string }> }
) {
  try {
    const { cle } = await params
    const body = await request.json()

    // Validation
    const validation = updateParametreSchema.safeParse(body)
    if (!validation.success) {
      return apiError(validation.error.issues[0].message, 400)
    }

    const { valeur, label, description } = validation.data

    // Vérifier que le paramètre existe
    const existingParam = await prisma.parametre.findUnique({
      where: { cle }
    })

    if (!existingParam) {
      return apiError('Paramètre non trouvé', 404)
    }

    // Mettre à jour
    const parametre = await prisma.parametre.update({
      where: { cle },
      data: {
        valeur,
        ...(label !== undefined && { label }),
        ...(description !== undefined && { description }),
      }
    })

    return apiSuccess(parametre, 'Paramètre mis à jour avec succès')
  } catch (error) {
    console.error('Erreur PATCH /api/parametres/[cle]:', error)
    return apiError('Erreur lors de la mise à jour du paramètre', 500)
  }
}

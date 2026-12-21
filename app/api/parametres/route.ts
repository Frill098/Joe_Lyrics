import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { withAdmin } from '@/lib/auth-middleware'
import { z } from 'zod'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'

const parametreSchema = z.object({
  cle: z.string().min(1, 'La clé est requise'),
  valeur: z.string(),
  label: z.string().optional(),
  groupe: z.string().default('general'),
  description: z.string().optional(),
})

// GET /api/parametres - Liste tous les paramètres (admin only)
export const GET = withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const groupe = searchParams.get('groupe')

    const where = groupe ? { groupe } : {}

    const parametres = await prisma.parametre.findMany({
      where,
      orderBy: [
        { groupe: 'asc' },
        { cle: 'asc' }
      ]
    })

    // Grouper par groupe
    const parametresGroupes = parametres.reduce((acc, param) => {
      if (!acc[param.groupe]) {
        acc[param.groupe] = []
      }
      acc[param.groupe].push(param)
      return acc
    }, {} as Record<string, typeof parametres>)

    return apiSuccess({
      parametres,
      parametresGroupes
    })
  } catch (error) {
    console.error('Erreur GET /api/parametres:', error)
    return apiError('Erreur lors de la récupération des paramètres', 500)
  }
})

// POST /api/parametres - Créer ou mettre à jour un paramètre (upsert)
export const POST = invalidatesCatalogue(withAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json()
    
    // Validation
    const validation = parametreSchema.safeParse(body)
    if (!validation.success) {
      return apiError(validation.error.issues[0].message, 400)
    }

    const { cle, valeur, label, groupe, description } = validation.data

    // Upsert (créer ou mettre à jour)
    const parametre = await prisma.parametre.upsert({
      where: { cle },
      update: {
        valeur,
        label,
        groupe,
        description,
      },
      create: {
        cle,
        valeur,
        label,
        groupe,
        description,
      }
    })

    return apiSuccess(parametre, 'Paramètre enregistré avec succès')
  } catch (error) {
    console.error('Erreur POST /api/parametres:', error)
    return apiError('Erreur lors de l\'enregistrement du paramètre', 500)
  }
}))

// DELETE /api/parametres - Supprimer un paramètre
export const DELETE = invalidatesCatalogue(withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const cle = searchParams.get('cle')

    if (!cle) {
      return apiError('La clé du paramètre est requise', 400)
    }

    await prisma.parametre.delete({
      where: { cle }
    })

    return apiSuccess(null, 'Paramètre supprimé avec succès')
  } catch (error) {
    console.error('Erreur DELETE /api/parametres:', error)
    return apiError('Erreur lors de la suppression du paramètre', 500)
  }
}))

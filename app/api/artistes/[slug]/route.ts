import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { artisteUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/artistes/[slug] - Récupérer un artiste par slug (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ slug }, slugParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    const artiste = await prisma.artiste.findUnique({
      where: { slug: validation.data.slug },
      include: {
        albums: {
          include: {
            _count: {
              select: {
                chansons: true
              }
            }
          },
          orderBy: { annee_sortie: 'desc' }
        },
        chansons: {
          include: {
            album: true
          },
          orderBy: { titre: 'asc' }
        },
        _count: {
          select: {
            abonnements: true,
            evenements: true
          }
        }
      }
    })

    if (!artiste) {
      return apiError('Artiste non trouvé', 404)
    }

    return apiSuccess(artiste)
  } catch (error) {
    console.error('Erreur GET /api/artistes/[slug]:', error)
    return apiError('Erreur lors de la récupération de l\'artiste', 500)
  }
}

// PUT /api/artistes/[slug] - Mettre à jour un artiste (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) => {
  try {
    const { slug } = await params
    
    // Validation des paramètres de route
    const paramsValidation = validateRouteParams({ slug }, slugParamSchema)
    if (paramsValidation.success === false) {
      return paramsValidation.response
    }

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, artisteUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const { bio, ...rest } = bodyValidation.data
    const artiste = await prisma.artiste.update({
      where: { slug: paramsValidation.data.slug },
      data: {
        ...rest,
        ...(bio !== undefined && { biographie: bio })
      }
    })

    return apiSuccess(artiste, 'Artiste mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/artistes/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Artiste non trouvé', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Un artiste avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de l\'artiste', 500)
  }
})

// DELETE /api/artistes/[slug] - Supprimer un artiste (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) => {
  try {
    const { slug } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ slug }, slugParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    await prisma.artiste.delete({
      where: { slug: validation.data.slug }
    })

    return apiSuccess({ message: 'Artiste supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/artistes/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Artiste non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'artiste', 500)
  }
})

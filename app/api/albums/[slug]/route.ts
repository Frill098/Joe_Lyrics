import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { albumUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/albums/[slug] - Récupérer un album par slug (PUBLIC)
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

    const album = await prisma.album.findUnique({
      where: { slug: validation.data.slug },
      include: {
        artiste: true,
        chansons: {
          orderBy: { titre: 'asc' }
        },
        _count: {
          select: { chansons: true }
        }
      }
    })

    if (!album) {
      return apiError('Album non trouvé', 404)
    }

    return apiSuccess(album)
  } catch (error) {
    console.error('Erreur GET /api/albums/[slug]:', error)
    return apiError('Erreur lors de la récupération de l\'album', 500)
  }
}

// PUT /api/albums/[slug] - Mettre à jour un album (ADMIN ONLY)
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
    const bodyValidation = await validateRequestBody(request, albumUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const album = await prisma.album.update({
      where: { slug: paramsValidation.data.slug },
      data: bodyValidation.data,
      include: {
        artiste: true
      }
    })

    return apiSuccess(album, 'Album mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/albums/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Album non trouvé', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Un album avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de l\'album', 500)
  }
})

// DELETE /api/albums/[slug] - Supprimer un album (ADMIN ONLY)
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

    await prisma.album.delete({
      where: { slug: validation.data.slug }
    })

    return apiSuccess({ message: 'Album supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/albums/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Album non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'album', 500)
  }
})

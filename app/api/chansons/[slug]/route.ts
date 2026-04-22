import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { chansonUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/chansons/[slug] - Récupérer une chanson par slug (PUBLIC)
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

    const chanson = await prisma.chanson.findUnique({
      where: { slug: validation.data.slug },
      include: {
        artiste: true,
        album: true,
        commentaires: {
          include: {
            utilisateur: {
              select: {
                id_utilisateur: true,
                nom: true
              }
            }
          },
          orderBy: { date_commentaire: 'desc' }
        },
        _count: {
          select: { ecoutes: true }
        }
      }
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    return apiSuccess(chanson)
  } catch (error) {
    console.error('Erreur GET /api/chansons/[slug]:', error)
    return apiError('Erreur lors de la récupération de la chanson', 500)
  }
}

// PUT /api/chansons/[slug] - Mettre à jour une chanson (ADMIN ONLY)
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
    const bodyValidation = await validateRequestBody(request, chansonUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const chanson = await prisma.chanson.update({
      where: { slug: paramsValidation.data.slug },
      data: bodyValidation.data,
      include: {
        artiste: true,
        album: true
      }
    })

    return apiSuccess(chanson, 'Chanson mise à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/chansons/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Une chanson avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de la chanson', 500)
  }
})

// DELETE /api/chansons/[slug] - Supprimer une chanson (ADMIN ONLY)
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

    await prisma.chanson.delete({
      where: { slug: validation.data.slug }
    })

    return apiSuccess({ message: 'Chanson supprimée avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/chansons/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }

    return apiError('Erreur lors de la suppression de la chanson', 500)
  }
})

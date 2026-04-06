import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { articleUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/articles/[slug] - Récupérer un article par slug (PUBLIC)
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

    const article = await prisma.article.findUnique({
      where: { slug: validation.data.slug },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true,
            role: true
          }
        }
      }
    })

    if (!article) {
      return apiError('Article non trouvé', 404)
    }

    return apiSuccess(article)
  } catch (error) {
    console.error('Erreur GET /api/articles/[slug]:', error)
    return apiError('Erreur lors de la récupération de l\'article', 500)
  }
}

// PUT /api/articles/[slug] - Mettre à jour un article (ADMIN ONLY)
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
    const bodyValidation = await validateRequestBody(request, articleUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const article = await prisma.article.update({
      where: { slug: paramsValidation.data.slug },
      data: bodyValidation.data,
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      }
    })

    return apiSuccess(article, 'Article mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/articles/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Article non trouvé', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Un article avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de l\'article', 500)
  }
})

// DELETE /api/articles/[slug] - Supprimer un article (ADMIN ONLY)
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

    await prisma.article.delete({
      where: { slug: validation.data.slug }
    })

    return apiSuccess({ message: 'Article supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/articles/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Article non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'article', 500)
  }
})

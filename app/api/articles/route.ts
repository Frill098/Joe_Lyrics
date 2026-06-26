import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { articleSchema, articleQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/articles - Liste tous les articles (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, articleQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit, search } = validation.data

    const where = search
      ? {
          OR: [
            { titre: { contains: search, mode: 'insensitive' as const } },
            { contenu: { contains: search, mode: 'insensitive' as const } }
          ]
        }
      : {}

    const articles = await prisma.article.findMany({
      where,
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      },
      take: limit,
      orderBy: { date_publication: 'desc' }
    })

    return apiSuccess(articles)
  } catch (error) {
    console.error('Erreur GET /api/articles:', error)
    return apiError('Erreur lors de la récupération des articles', 500)
  }
}

// POST /api/articles - Créer un nouvel article (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    
    // Validation avec Zod
    const validation = await validateRequestBody(request, articleSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_utilisateur, titre, slug, contenu, image_url } = validation.data

    const article = await prisma.article.create({
      data: {
        id_utilisateur,
        titre,
        slug,
        contenu,
        image_url: image_url || null
      },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      }
    })

    // Journaliser la création
    if (session?.user?.id) {
      await logModification({
        userId: parseInt(session.user.id),
        action: 'CREATE',
        entite: 'article',
        idEntite: article.id_article,
        nomEntite: article.titre,
        details: {
          auteur: article.utilisateur.nom,
          slug: article.slug,
          date_publication: article.date_publication
        }
      })
    }

    return apiSuccess(article, 'Article créé avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/articles:', error)
    
    if (error.code === 'P2002') {
      return apiError('Un article avec ce slug existe déjà', 409)
    }

    if (error.code === 'P2003') {
      return apiError('L\'utilisateur spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de la création de l\'article', 500)
  }
})

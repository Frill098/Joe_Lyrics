import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { formatZodErrors } from '@/lib/validations'
import { z } from 'zod'

// Schema de validation pour les paramètres de requête
const actualitesQuerySchema = z.object({
  source: z.enum(['all', 'interne', 'externe']).default('all'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10)
})

// Interface pour les articles internes
interface ArticleInterne {
  id: string
  titre: string
  contenu: string
  date_publication: string
  auteur: string
  slug: string
  source: 'interne'
  image_url?: string | null
}

// Interface pour les articles externes (GNews)
interface ArticleExterne {
  id: string
  titre: string
  contenu: string
  date_publication: string
  auteur: string
  slug: string
  source: 'externe'
  image_url?: string
  url?: string
}

type Article = ArticleInterne | ArticleExterne

// Cache pour les articles externes (1 heure)
let cachedExternalNews: ArticleExterne[] | null = null
let cacheTimestamp: number | null = null
const CACHE_DURATION = 60 * 60 * 1000 // 1 heure en millisecondes

/**
 * Récupère les articles externes depuis GNews API
 */
async function fetchExternalNews(): Promise<ArticleExterne[]> {
  // Vérifier le cache
  if (cachedExternalNews && cacheTimestamp && Date.now() - cacheTimestamp < CACHE_DURATION) {
    return cachedExternalNews
  }

  const apiUrl = process.env.NEWS_API_URL
  const apiKey = process.env.NEWS_API_KEY

  // Si les variables d'environnement ne sont pas configurées, retourner un tableau vide
  if (!apiUrl || !apiKey) {
    console.warn('NEWS_API_URL ou NEWS_API_KEY non configuré')
    return []
  }

  try {
    // Recherche d'articles gospel béninois
    const query = encodeURIComponent('gospel bénin OR gospel béninois OR musique chrétienne bénin')
    const url = `${apiUrl}?q=${query}&lang=fr&country=bj&max=10&apikey=${apiKey}`

    const response = await fetch(url, {
      next: { revalidate: 3600 } // Cache Next.js de 1 heure
    })

    if (!response.ok) {
      console.error('Erreur API GNews:', response.status, response.statusText)
      return []
    }

    const data = await response.json()

    if (!data.articles || !Array.isArray(data.articles)) {
      return []
    }

    // Transformer les articles GNews en format unifié
    const articles: ArticleExterne[] = data.articles.map((article: any, index: number) => ({
      id: `externe-${article.url || index}`,
      titre: article.title || 'Sans titre',
      contenu: article.description || article.content || '',
      date_publication: article.publishedAt || new Date().toISOString(),
      auteur: article.source?.name || 'Source externe',
      slug: `externe-${Date.now()}-${index}`,
      source: 'externe' as const,
      image_url: article.image || undefined,
      url: article.url
    }))

    // Mettre en cache
    cachedExternalNews = articles
    cacheTimestamp = Date.now()

    return articles
  } catch (error) {
    console.error('Erreur lors de la récupération des actualités externes:', error)
    return []
  }
}

/**
 * Récupère les articles internes depuis la base de données
 */
async function fetchInternalArticles(limit: number): Promise<ArticleInterne[]> {
  try {
    const articles = await prisma.article.findMany({
      include: {
        utilisateur: {
          select: {
            nom: true
          }
        }
      },
      take: limit,
      orderBy: { date_publication: 'desc' }
    })

    return articles.map(article => ({
      id: `interne-${article.id_article}`,
      titre: article.titre,
      contenu: article.contenu,
      date_publication: article.date_publication.toISOString(),
      auteur: article.utilisateur.nom,
      slug: article.slug,
      source: 'interne' as const,
      image_url: article.image_url
    }))
  } catch (error) {
    console.error('Erreur lors de la récupération des articles internes:', error)
    return []
  }
}

/**
 * GET /api/actualites
 * Récupère les actualités (internes, externes, ou les deux)
 * 
 * Query params:
 * - source: 'all' | 'interne' | 'externe' (default: 'all')
 * - page: number (default: 1)
 * - limit: number (default: 10, max: 50)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres
    const validation = actualitesQuerySchema.safeParse({
      source: searchParams.get('source') || 'all',
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '10'
    })

    if (!validation.success) {
      return apiError('Paramètres invalides', 400, formatZodErrors(validation.error))
    }

    const { source, page, limit } = validation.data

    let articles: Article[] = []

    // Récupérer les articles selon la source demandée
    if (source === 'all' || source === 'interne') {
      const internesArticles = await fetchInternalArticles(limit)
      articles = [...articles, ...internesArticles]
    }

    if (source === 'all' || source === 'externe') {
      const externesArticles = await fetchExternalNews()
      articles = [...articles, ...externesArticles]
    }

    // Trier par date décroissante
    articles.sort((a, b) => {
      const dateA = new Date(a.date_publication).getTime()
      const dateB = new Date(b.date_publication).getTime()
      return dateB - dateA
    })

    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedArticles = articles.slice(startIndex, endIndex)

    return apiSuccess({
      articles: paginatedArticles,
      pagination: {
        page,
        limit,
        total: articles.length,
        totalPages: Math.ceil(articles.length / limit)
      }
    })
  } catch (error) {
    console.error('Erreur GET /api/actualites:', error)
    return apiError('Erreur lors de la récupération des actualités', 500)
  }
}

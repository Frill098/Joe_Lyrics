import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { commentaireSchema, commentaireQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { checkRateLimit, tooManyRequests, RATE_LIMITS } from '@/lib/rate-limit'

const commentaireSelect = {
  id_commentaire: true,
  id_utilisateur: true,
  id_chanson: true,
  contenu: true,
  date_commentaire: true,
  utilisateur: { select: { id_utilisateur: true, nom: true, photo_profil: true } },
  chanson: { select: { id_chanson: true, titre: true, slug: true } },
} as const

// GET /api/commentaires?chanson_id=N - Commentaires d'une chanson (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const validation = validateSearchParams(searchParams, commentaireQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { chanson_id, id_chanson, utilisateur_id, limit, sort } = validation.data
    const chansonId = chanson_id ?? id_chanson

    // Filtre obligatoire : on ne liste jamais les commentaires de tout le site
    if (!chansonId && !utilisateur_id) {
      return apiError('Le paramètre chanson_id est requis', 400)
    }

    const commentaires = await prisma.commentaire.findMany({
      where: {
        ...(chansonId ? { id_chanson: chansonId } : {}),
        ...(utilisateur_id ? { id_utilisateur: utilisateur_id } : {}),
      },
      select: commentaireSelect,
      take: limit ?? 50,
      orderBy: { date_commentaire: sort === 'oldest' ? 'asc' : 'desc' },
    })

    return apiSuccess(commentaires)
  } catch (error) {
    console.error('Erreur GET /api/commentaires:', error)
    return apiError('Erreur lors de la récupération des commentaires', 500)
  }
}

// POST /api/commentaires - Publier un commentaire au nom de l'utilisateur connecté (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest, _context, session) => {
  const limit = await checkRateLimit(RATE_LIMITS.comment, String(session.userId))
  if (!limit.allowed) return tooManyRequests(limit.retryAfterSeconds)

  try {
    const validation = await validateRequestBody(request, commentaireSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_chanson, contenu } = validation.data

    const commentaire = await prisma.commentaire.create({
      data: { id_utilisateur: session.userId, id_chanson, contenu },
      select: commentaireSelect,
    })

    return apiSuccess(commentaire, 'Commentaire publié', 201)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return apiError('Chanson introuvable', 404)
    }
    console.error('Erreur POST /api/commentaires:', error)
    return apiError('Erreur lors de la création du commentaire', 500)
  }
})

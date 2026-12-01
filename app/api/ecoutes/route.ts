import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { ecouteSchema, MAX_PAGE_SIZE } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { checkRateLimit, tooManyRequests, RATE_LIMITS } from '@/lib/rate-limit'
import { z } from 'zod'

// Une même chanson n'est comptée qu'une fois par fenêtre (anti double-comptage)
const LISTEN_DEDUP_WINDOW_MS = 30_000

const ecouteQuerySchema = z.object({
  chanson_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number)
    .pipe(z.number().int().min(1).max(MAX_PAGE_SIZE)).optional(),
  // Conservé pour compatibilité : ignoré, l'historique est toujours celui de la session
  utilisateur_id: z.string().optional(),
})

// GET /api/ecoutes - Historique d'écoute de l'utilisateur connecté (AUTH REQUIRED)
export const GET = withAuth(async (request: NextRequest, _context, session) => {
  try {
    const { searchParams } = new URL(request.url)
    const validation = validateSearchParams(searchParams, ecouteQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { chanson_id, limit } = validation.data

    const ecoutes = await prisma.ecoute.findMany({
      where: {
        id_utilisateur: session.userId,
        ...(chanson_id ? { id_chanson: chanson_id } : {}),
      },
      select: {
        id_ecoute: true,
        date_ecoute: true,
        chanson: {
          select: {
            id_chanson: true,
            titre: true,
            slug: true,
            image_url: true,
            youtube_url: true,
            duree: true,
            artiste: { select: { nom: true, slug: true } },
            album: { select: { titre: true, couverture: true } },
          },
        },
      },
      take: limit ?? 50,
      orderBy: { date_ecoute: 'desc' },
    })

    return apiSuccess(ecoutes)
  } catch (error) {
    console.error('Erreur GET /api/ecoutes:', error)
    return apiError('Erreur lors de la récupération des écoutes', 500)
  }
})

// POST /api/ecoutes - Enregistrer une écoute pour l'utilisateur connecté (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest, _context, session) => {
  const limit = await checkRateLimit(RATE_LIMITS.listen, String(session.userId))
  if (!limit.allowed) return tooManyRequests(limit.retryAfterSeconds)

  try {
    const validation = await validateRequestBody(request, ecouteSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_chanson } = validation.data

    const recent = await prisma.ecoute.findFirst({
      where: {
        id_utilisateur: session.userId,
        id_chanson,
        date_ecoute: { gte: new Date(Date.now() - LISTEN_DEDUP_WINDOW_MS) },
      },
      select: { id_ecoute: true },
    })
    if (recent) {
      return apiSuccess({ id_ecoute: recent.id_ecoute, deduplique: true })
    }

    const ecoute = await prisma.ecoute.create({
      data: { id_utilisateur: session.userId, id_chanson },
      select: { id_ecoute: true, date_ecoute: true },
    })

    return apiSuccess(ecoute, 'Écoute enregistrée', 201)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return apiError('Chanson introuvable', 404)
    }
    console.error('Erreur POST /api/ecoutes:', error)
    return apiError('Erreur lors de l\'enregistrement de l\'écoute', 500)
  }
})

// DELETE /api/ecoutes - Vider l'historique d'écoute (AUTH REQUIRED)
// ?id_ecoute=N supprime une seule entrée
export const DELETE = withAuth(async (request: NextRequest, _context, session) => {
  try {
    const idParam = new URL(request.url).searchParams.get('id_ecoute')
    const idEcoute = idParam && /^\d+$/.test(idParam) ? Number(idParam) : null

    const result = await prisma.ecoute.deleteMany({
      where: {
        id_utilisateur: session.userId,
        ...(idEcoute ? { id_ecoute: idEcoute } : {}),
      },
    })

    return apiSuccess(
      { count: result.count },
      `${result.count} écoute${result.count > 1 ? 's' : ''} supprimée${result.count > 1 ? 's' : ''}`
    )
  } catch (error) {
    console.error('Erreur DELETE /api/ecoutes:', error)
    return apiError('Erreur lors de la suppression de l\'historique', 500)
  }
})

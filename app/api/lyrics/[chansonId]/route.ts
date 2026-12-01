import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { readStoredLyrics } from '@/lib/lyrics-parser'
import { withAdmin } from '@/lib/auth-middleware'
import { idParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

const MAX_LYRIC_LINES = 2000

const lyricsUpdateSchema = z.object({
  lyrics: z.array(
    z.object({
      text: z.string().max(500),
      timestamp: z.number().min(-1).max(24 * 3600),
      time: z.string().max(20).optional(),
    })
  ).max(MAX_LYRIC_LINES, `${MAX_LYRIC_LINES} lignes maximum`),
})

// GET /api/lyrics/[chansonId] - Récupérer les lyrics d'une chanson (PUBLIC)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ chansonId: string }> }
) {
  try {
    const { chansonId } = await params
    const validation = validateRouteParams({ id: chansonId }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: validation.data.id },
      select: {
        id_chanson: true,
        titre: true,
        slug: true,
        lyrics_synchronises: true,
        youtube_url: true,
        artiste: { select: { nom: true, slug: true } },
      },
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    // Supporte le format JSON (actuel) ET le format LRC / texte brut (historique)
    const lines = readStoredLyrics(chanson.lyrics_synchronises)

    return apiSuccess({
      chanson: {
        id: chanson.id_chanson,
        titre: chanson.titre,
        slug: chanson.slug,
        youtube_url: chanson.youtube_url,
        artiste: chanson.artiste,
      },
      lyrics: {
        lines,
        hasTimestamps: lines.some(line => line.timestamp !== -1),
        linesCount: lines.length,
      },
    })
  } catch (error) {
    console.error('Erreur GET lyrics:', error)
    return apiError('Erreur lors de la récupération des lyrics', 500)
  }
}

// DELETE /api/lyrics/[chansonId] - Supprimer les lyrics d'une chanson (ADMIN ONLY)
export const DELETE = withAdmin<{ chansonId: string }>(async (_request, { params }) => {
  try {
    const { chansonId } = await params
    const validation = validateRouteParams({ id: chansonId }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    await prisma.chanson.update({
      where: { id_chanson: validation.data.id },
      data: { lyrics_synchronises: null },
    })

    return apiSuccess({ message: 'Paroles supprimées' })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }
    console.error('Erreur DELETE lyrics:', error)
    return apiError('Erreur lors de la suppression des lyrics', 500)
  }
})

// PUT /api/lyrics/[chansonId] - Mettre à jour les lyrics synchronisées (ADMIN ONLY)
export const PUT = withAdmin<{ chansonId: string }>(async (request, { params }) => {
  try {
    const { chansonId } = await params
    const validation = validateRouteParams({ id: chansonId }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    const body = await validateRequestBody(request, lyricsUpdateSchema)
    if (body.success === false) {
      return body.response
    }
    const { lyrics } = body.data

    const chanson = await prisma.chanson.update({
      where: { id_chanson: validation.data.id },
      data: { lyrics_synchronises: JSON.stringify(lyrics) },
      select: {
        id_chanson: true,
        titre: true,
        slug: true,
        artiste: { select: { nom: true } },
      },
    })

    return apiSuccess(
      {
        chanson: {
          id: chanson.id_chanson,
          titre: chanson.titre,
          slug: chanson.slug,
          artiste: chanson.artiste,
        },
        lyrics: {
          lines: lyrics,
          linesCount: lyrics.length,
          hasTimestamps: lyrics.some(line => line.timestamp !== -1),
        },
      },
      'Paroles synchronisées mises à jour'
    )
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }
    console.error('Erreur PUT lyrics:', error)
    return apiError('Erreur lors de la mise à jour des lyrics', 500)
  }
})

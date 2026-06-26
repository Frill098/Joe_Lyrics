import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseLyrics } from '@/lib/lyrics-parser'
import { withAdmin } from '@/lib/auth-middleware'
import { idParamSchema } from '@/lib/validations'
import { validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/lyrics/[chansonId] - Récupérer les lyrics d'une chanson (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chansonId: string }> }
) {
  try {
    const { chansonId } = await params
    
    // Validation des paramètres de route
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
        artiste: {
          select: {
            nom: true,
            slug: true
          }
        }
      }
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    // Parser les lyrics : supporte le format JSON (nouveau) ET le format LRC/texte brut (legacy)
    const parseStoredLyrics = (raw: string) => {
      // 1. Tenter le format JSON ({ timestamp, time, text })
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && (parsed.length === 0 || 'text' in parsed[0])) {
          return parsed
        }
      } catch {
        // pas du JSON → on continue
      }
      // 2. Fallback : parser comme LRC / SRT / texte brut
      return parseLyrics(raw).lines
    }

    const lines = chanson.lyrics_synchronises
      ? parseStoredLyrics(chanson.lyrics_synchronises)
      : []

    return apiSuccess({
      chanson: {
        id: chanson.id_chanson,
        titre: chanson.titre,
        slug: chanson.slug,
        youtube_url: chanson.youtube_url,
        artiste: chanson.artiste
      },
      lyrics: {
        lines,
        hasTimestamps: lines.some(line => line.timestamp !== -1),
        linesCount: lines.length
      }
    })
  } catch (error) {
    console.error('Erreur GET lyrics:', error)
    return apiError('Erreur lors de la récupération des lyrics', 500)
  }
}

// DELETE /api/lyrics/[chansonId] - Supprimer les lyrics d'une chanson (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ chansonId: string }> }
) => {
  try {
    const { chansonId } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id: chansonId }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    await prisma.chanson.update({
      where: { id_chanson: validation.data.id },
      data: {
        lyrics_synchronises: null
      }
    })

    return apiSuccess({ message: 'Lyrics supprimées avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE lyrics:', error)

    if (error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }

    return apiError('Erreur lors de la suppression des lyrics', 500)
  }
})

// PUT /api/lyrics/[chansonId] - Mettre à jour les lyrics synchronisées (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ chansonId: string }> }
) => {
  try {
    const { chansonId } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ id: chansonId }, idParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    const body = await request.json()
    const { lyrics } = body

    if (!lyrics || !Array.isArray(lyrics)) {
      return apiError('Le champ "lyrics" est requis et doit être un tableau', 400)
    }

    // Valider la structure des lyrics
    for (const line of lyrics) {
      if (typeof line.text !== 'string') {
        return apiError('Chaque ligne doit avoir un champ "text" de type string', 400)
      }
      if (typeof line.timestamp !== 'number') {
        return apiError('Chaque ligne doit avoir un champ "timestamp" de type number', 400)
      }
    }

    // Convertir en JSON string pour stockage
    const lyricsJSON = JSON.stringify(lyrics)

    // Mettre à jour la chanson
    const chanson = await prisma.chanson.update({
      where: { id_chanson: validation.data.id },
      data: {
        lyrics_synchronises: lyricsJSON
      },
      select: {
        id_chanson: true,
        titre: true,
        slug: true,
        lyrics_synchronises: true,
        artiste: {
          select: {
            nom: true
          }
        }
      }
    })

    return apiSuccess(
      {
        chanson: {
          id: chanson.id_chanson,
          titre: chanson.titre,
          slug: chanson.slug,
          artiste: chanson.artiste
        },
        lyrics: {
          lines: lyrics,
          linesCount: lyrics.length,
          hasTimestamps: lyrics.some((line: any) => line.timestamp !== -1)
        }
      },
      'Lyrics synchronisées mises à jour avec succès'
    )
  } catch (error: any) {
    console.error('Erreur PUT lyrics:', error)

    if (error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }

    return apiError('Erreur lors de la mise à jour des lyrics', 500)
  }
})

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { lyricsFromJSON } from '@/lib/lyrics-parser'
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

    // Parser les lyrics depuis JSON
    const lines = chanson.lyrics_synchronises
      ? lyricsFromJSON(chanson.lyrics_synchronises)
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

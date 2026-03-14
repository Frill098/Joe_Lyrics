import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { lyricsFromJSON } from '@/lib/lyrics-parser'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/lyrics/[chansonId] - Récupérer les lyrics d'une chanson (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: { chansonId: string } }
) {
  try {
    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: parseInt(params.chansonId) },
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
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    // Parser les lyrics depuis JSON
    const lines = chanson.lyrics_synchronises
      ? lyricsFromJSON(chanson.lyrics_synchronises)
      : []

    return NextResponse.json({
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
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des lyrics' },
      { status: 500 }
    )
  }
}

// DELETE /api/lyrics/[chansonId] - Supprimer les lyrics d'une chanson (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: { chansonId: string } }
) => {
  try {
    await prisma.chanson.update({
      where: { id_chanson: parseInt(params.chansonId) },
      data: {
        lyrics_synchronises: null
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Lyrics supprimées avec succès'
    })
  } catch (error: any) {
    console.error('Erreur DELETE lyrics:', error)

    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression des lyrics' },
      { status: 500 }
    )
  }
})

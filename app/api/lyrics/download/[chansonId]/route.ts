import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { lyricsFromJSON, generateLRCFile } from '@/lib/lyrics-parser'

// GET /api/lyrics/download/[chansonId] - Télécharger les lyrics au format LRC
export async function GET(
  request: NextRequest,
  { params }: { params: { chansonId: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'lrc' // lrc, txt, json

    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: parseInt(params.chansonId) },
      select: {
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

    if (!chanson) {
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    if (!chanson.lyrics_synchronises) {
      return NextResponse.json(
        { error: 'Aucune parole disponible pour cette chanson' },
        { status: 404 }
      )
    }

    const lines = lyricsFromJSON(chanson.lyrics_synchronises)
    const fileName = `${chanson.slug}-lyrics`

    // Format LRC (standard karaoke)
    if (format === 'lrc') {
      const lrcContent = generateLRCFile(lines)
      const header = `[ti:${chanson.titre}]\n[ar:${chanson.artiste.nom}]\n\n`
      const fullContent = header + lrcContent

      return new NextResponse(fullContent, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fileName}.lrc"`
        }
      })
    }

    // Format TXT (texte simple)
    if (format === 'txt') {
      const txtContent = lines
        .map(line => `${line.time} ${line.text}`)
        .join('\n')
      const header = `${chanson.titre} - ${chanson.artiste.nom}\n\n`
      const fullContent = header + txtContent

      return new NextResponse(fullContent, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': `attachment; filename="${fileName}.txt"`
        }
      })
    }

    // Format JSON
    if (format === 'json') {
      const jsonContent = JSON.stringify(
        {
          titre: chanson.titre,
          artiste: chanson.artiste.nom,
          lyrics: lines
        },
        null,
        2
      )

      return new NextResponse(jsonContent, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${fileName}.json"`
        }
      })
    }

    return NextResponse.json(
      { error: 'Format non supporté. Utilisez: lrc, txt ou json' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Erreur download lyrics:', error)
    return NextResponse.json(
      { error: 'Erreur lors du téléchargement des lyrics' },
      { status: 500 }
    )
  }
}

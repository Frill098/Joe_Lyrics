import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { lyricsFromJSON, generateLRCFile } from '@/lib/lyrics-parser'
import { idParamSchema } from '@/lib/validations'
import { validateRouteParams, validateSearchParams } from '@/lib/validation-utils'
import { apiError } from '@/lib/api-response'
import { z } from 'zod'

const lyricsDownloadQuerySchema = z.object({
  format: z.enum(['lrc', 'txt', 'json'], { errorMap: () => ({ message: 'Le format doit être "lrc", "txt" ou "json"' }) }).default('lrc'),
})

// GET /api/lyrics/download/[chansonId] - Télécharger les lyrics au format LRC
export async function GET(
  request: NextRequest,
  { params }: { params: { chansonId: string } }
) {
  try {
    // Validation des paramètres de route
    const paramsValidation = validateRouteParams({ id: params.chansonId }, idParamSchema)
    if (paramsValidation.success === false) {
      return paramsValidation.response
    }

    // Validation des paramètres de recherche
    const { searchParams } = new URL(request.url)
    const queryValidation = validateSearchParams(searchParams, lyricsDownloadQuerySchema)
    if (queryValidation.success === false) {
      return queryValidation.response
    }

    const { format } = queryValidation.data

    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: paramsValidation.data.id },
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
      return apiError('Chanson non trouvée', 404)
    }

    if (!chanson.lyrics_synchronises) {
      return apiError('Aucune parole disponible pour cette chanson', 404)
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

    return apiError('Format non supporté. Utilisez: lrc, txt ou json', 400)
  } catch (error) {
    console.error('Erreur download lyrics:', error)
    return apiError('Erreur lors du téléchargement des lyrics', 500)
  }
}

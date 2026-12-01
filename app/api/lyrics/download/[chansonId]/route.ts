import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { readStoredLyrics } from '@/lib/lyrics-parser'
import { idParamSchema } from '@/lib/validations'
import { validateRouteParams, validateSearchParams } from '@/lib/validation-utils'
import { apiError } from '@/lib/api-response'
import {
  LYRICS_EXPORT_FORMATS,
  EXPORT_CONTENT_TYPES,
  exportFileName,
  hasTimestamps,
  toDocx,
  toLrc,
  toPdf,
  toPlainText,
  type LyricsExportFormat,
} from '@/lib/lyrics-export'

// Génération PDF/Word : runtime Node.js (accès aux polices embarquées)
export const runtime = 'nodejs'

const querySchema = z.object({
  format: z.enum(LYRICS_EXPORT_FORMATS).default('pdf'),
})

// GET /api/lyrics/download/[chansonId]?format=pdf|docx|txt|lrc (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chansonId: string }> }
) {
  const { chansonId } = await params
  const paramsValidation = validateRouteParams({ id: chansonId }, idParamSchema)
  if (paramsValidation.success === false) return paramsValidation.response

  const queryValidation = validateSearchParams(new URL(request.url).searchParams, querySchema)
  if (queryValidation.success === false) return queryValidation.response
  const format: LyricsExportFormat = queryValidation.data.format

  try {
    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: paramsValidation.data.id },
      select: {
        titre: true,
        slug: true,
        lyrics_synchronises: true,
        artiste: { select: { nom: true } },
        album: { select: { titre: true } },
      },
    })

    if (!chanson) return apiError('Chanson non trouvée', 404)

    const lines = readStoredLyrics(chanson.lyrics_synchronises)
    if (lines.length === 0) return apiError('Aucune parole disponible pour cette chanson', 404)

    if (format === 'lrc' && !hasTimestamps(lines)) {
      return apiError('Ces paroles ne sont pas synchronisées : le format LRC n\'est pas disponible', 422)
    }

    const meta = { titre: chanson.titre, artiste: chanson.artiste.nom, album: chanson.album?.titre ?? null }

    const body: Uint8Array | string =
      format === 'pdf' ? await toPdf(meta, lines)
        : format === 'docx' ? new Uint8Array(await toDocx(meta, lines))
          : format === 'lrc' ? toLrc(meta, lines)
            : toPlainText(meta, lines)

    return new NextResponse(body as BodyInit, {
      headers: {
        'Content-Type': EXPORT_CONTENT_TYPES[format],
        'Content-Disposition': `attachment; filename="${exportFileName(chanson.slug, format)}"`,
        'Cache-Control': 'public, max-age=300',
      },
    })
  } catch (error) {
    // Détail dans les logs serveur uniquement
    console.error(`Erreur téléchargement paroles (${format}):`, error)
    return apiError('Erreur lors de la génération du fichier', 500)
  }
}

import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { parseLyrics, lyricsToJSON } from '@/lib/lyrics-parser'
import { withAdmin } from '@/lib/auth-middleware'
import { apiSuccess, apiError, handleApiError } from '@/lib/api-response'
import { extractLyricsText, LyricsImportError, MAX_LYRICS_TEXT_LENGTH, MAX_LYRICS_FILE_SIZE, MAX_LYRICS_FILE_SIZE_LABEL } from '@/lib/lyrics-import'

// Extraction Word / PDF : runtime Node.js
export const runtime = 'nodejs'

const jsonBodySchema = z.object({
  chansonId: z.coerce.number().int().positive(),
  lyrics: z.string().trim().min(1, 'Les paroles sont vides').max(MAX_LYRICS_TEXT_LENGTH),
})

async function saveLyrics(chansonId: number, text: string) {
  const parsed = parseLyrics(text)
  if (parsed.lines.length === 0) {
    throw new LyricsImportError('Aucune ligne de paroles exploitable.')
  }
  await prisma.chanson.update({
    where: { id_chanson: chansonId },
    data: { lyrics_synchronises: lyricsToJSON(parsed) },
  })
  return parsed
}

async function assertChansonExists(chansonId: number): Promise<boolean> {
  const chanson = await prisma.chanson.findUnique({
    where: { id_chanson: chansonId },
    select: { id_chanson: true },
  })
  return chanson !== null
}

/**
 * POST /api/lyrics/upload (ADMIN ONLY)
 *
 * 1. JSON  { chansonId, lyrics }            → enregistre le texte saisi dans l'éditeur
 * 2. FormData { file, chanson_id, mode? }   → fichier Word (.docx), PDF, TXT, LRC ou SRT
 *    - mode=preview : extrait le texte et le renvoie SANS l'enregistrer (relecture dans l'éditeur)
 *    - sinon        : extrait, analyse et enregistre directement
 */
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const contentType = request.headers.get('content-type') || ''

    if (contentType.includes('application/json')) {
      const body = jsonBodySchema.safeParse(await request.json().catch(() => null))
      if (!body.success) {
        return apiError(body.error.issues[0]?.message ?? 'chansonId et lyrics requis', 400)
      }
      if (!(await assertChansonExists(body.data.chansonId))) {
        return apiError('Chanson non trouvée', 404)
      }
      const parsed = await saveLyrics(body.data.chansonId, body.data.lyrics)
      return apiSuccess({ format: parsed.format, linesCount: parsed.lines.length }, 'Paroles enregistrées')
    }

    const formData = await request.formData()
    const file = formData.get('file')
    const chansonIdRaw = formData.get('chanson_id')
    const mode = formData.get('mode')

    if (!(file instanceof File)) {
      return apiError('Aucun fichier reçu', 400)
    }
    // Contrôle avant lecture : un fichier énorme n'est jamais chargé en mémoire
    if (file.size > MAX_LYRICS_FILE_SIZE) {
      return apiError(`Le fichier ne doit pas dépasser ${MAX_LYRICS_FILE_SIZE_LABEL}.`, 413)
    }
    const chansonId = typeof chansonIdRaw === 'string' && /^\d+$/.test(chansonIdRaw) ? Number(chansonIdRaw) : null
    if (!chansonId) {
      return apiError('chanson_id invalide', 400)
    }
    if (!(await assertChansonExists(chansonId))) {
      return apiError('Chanson non trouvée', 404)
    }

    const bytes = new Uint8Array(await file.arrayBuffer())
    const { kind, text } = await extractLyricsText(file.name, bytes)

    if (mode === 'preview') {
      const parsed = parseLyrics(text)
      return apiSuccess({
        source: kind,
        text,
        parsed: { format: parsed.format, linesCount: parsed.lines.length },
      })
    }

    const parsed = await saveLyrics(chansonId, text)
    return apiSuccess(
      {
        source: kind,
        parsed: {
          format: parsed.format,
          linesCount: parsed.lines.length,
          preview: parsed.lines.slice(0, 5),
        },
        file: { name: file.name, size: file.size },
      },
      'Paroles importées'
    )
  } catch (error) {
    if (error instanceof LyricsImportError) {
      return apiError(error.message, 400)
    }
    return handleApiError(error, 'upload lyrics', "Erreur lors de l'import des paroles")
  }
})

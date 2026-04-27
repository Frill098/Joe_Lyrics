import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseLyrics, lyricsToJSON } from '@/lib/lyrics-parser'
import { withAdmin } from '@/lib/auth-middleware'
import { apiSuccess, apiError } from '@/lib/api-response'
import { z } from 'zod'
import mammoth from 'mammoth'

const lyricsUploadSchema = z.object({
  file: z.instanceof(File).refine(
    (file) => file.type === 'text/plain' || file.name.endsWith('.txt'),
    "Le fichier doit être au format .txt"
  ).refine(
    (file) => file.size <= 1024 * 1024, // 1MB
    "Le fichier ne doit pas dépasser 1MB"
  ),
  chanson_id: z.string().regex(/^\d+$/, "L'ID de la chanson doit être un nombre").transform(Number),
  file_url: z.string().url("URL du fichier invalide"),
  file_path: z.string().min(1, "Le chemin du fichier est requis"),
})

// Fonction pour extraire le texte d'un fichier DOCX
async function extractTextFromDocx(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
  } catch (error) {
    console.error('Erreur extraction DOCX:', error)
    throw new Error('Impossible d\'extraire le texte du fichier DOCX')
  }
}

// POST /api/lyrics/upload - Upload et parser un fichier lyrics (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const contentType = request.headers.get('content-type') || ''

    // Support JSON body (depuis l'éditeur)
    if (contentType.includes('application/json')) {
      const body = await request.json()
      const { chansonId, lyrics } = body

      if (!chansonId || !lyrics) {
        return apiError('chansonId et lyrics requis', 400)
      }

      // Vérifier que la chanson existe
      const chanson = await prisma.chanson.findUnique({
        where: { id_chanson: chansonId }
      })

      if (!chanson) {
        return apiError('Chanson non trouvée', 404)
      }

      // Parser les lyrics
      const parsed = parseLyrics(lyrics)

      // Convertir en JSON pour stockage
      const lyricsJSON = lyricsToJSON(parsed)

      // Mettre à jour la chanson
      await prisma.chanson.update({
        where: { id_chanson: chansonId },
        data: { lyrics_synchronises: lyricsJSON }
      })

      return apiSuccess({ message: 'Paroles mises à jour' })
    }

    // Support FormData (upload fichier)
    const formData = await request.formData()
    const file = formData.get('file') as File
    const chanson_id = formData.get('chanson_id') as string
    const file_url = formData.get('file_url') as string | null
    const file_path = formData.get('file_path') as string | null

    // Validation manuelle car FormData
    if (!file || !chanson_id) {
      return apiError('Fichier et chanson_id requis', 400)
    }

    // Valider le fichier
    const isTextFile = file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.lrc')
    const isDocxFile = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')
    
    if (!isTextFile && !isDocxFile) {
      return apiError('Le fichier doit être au format .txt, .lrc ou .docx', 400)
    }

    if (file.size > 1024 * 1024) {
      return apiError('Le fichier ne doit pas dépasser 1MB', 400)
    }

    // Valider chanson_id
    const chansonIdNum = parseInt(chanson_id)
    if (isNaN(chansonIdNum)) {
      return apiError('L\'ID de la chanson doit être un nombre', 400)
    }

    // Vérifier que la chanson existe
    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: chansonIdNum }
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    // Lire le contenu du fichier
    let content: string
    
    if (isDocxFile) {
      // Extraire le texte du fichier DOCX
      content = await extractTextFromDocx(file)
    } else {
      // Lire le fichier texte normalement
      content = await file.text()
    }

    // Parser les lyrics
    const parsed = parseLyrics(content)

    // Convertir en JSON pour stockage
    const lyricsJSON = lyricsToJSON(parsed)

    // Mettre à jour la chanson avec les lyrics synchronisées
    const updatedChanson = await prisma.chanson.update({
      where: { id_chanson: chansonIdNum },
      data: {
        lyrics_synchronises: lyricsJSON,
      }
    })

    return apiSuccess({
      chanson: updatedChanson,
      parsed: {
        format: parsed.format,
        linesCount: parsed.lines.length,
        preview: parsed.lines.slice(0, 5)
      },
      file: {
        url: file_url || null,
        path: file_path || null,
        name: file.name,
        size: file.size,
        type: file.type
      }
    }, 'Lyrics uploadées avec succès')
  } catch (error: any) {
    console.error('Erreur upload lyrics:', error)
    console.error('Stack trace:', error.stack)
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      cause: error.cause
    })
    return apiError(error.message || 'Erreur lors de l\'upload des lyrics', 500)
  }
})

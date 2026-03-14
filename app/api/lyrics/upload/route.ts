import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parseLyrics, lyricsToJSON } from '@/lib/lyrics-parser'
import { withAdmin } from '@/lib/auth-middleware'

// POST /api/lyrics/upload - Upload et parser un fichier lyrics (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const chansonId = formData.get('chanson_id') as string
    const fileUrl = formData.get('file_url') as string // URL du fichier uploadé sur Supabase
    const filePath = formData.get('file_path') as string

    if (!file || !chansonId || !fileUrl || !filePath) {
      return NextResponse.json(
        { error: 'Fichier, chanson_id, file_url et file_path requis' },
        { status: 400 }
      )
    }

    // Vérifier que la chanson existe
    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: parseInt(chansonId) }
    })

    if (!chanson) {
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    // Lire le contenu du fichier
    const content = await file.text()

    // Parser les lyrics
    const parsed = parseLyrics(content)

    // Convertir en JSON pour stockage
    const lyricsJSON = lyricsToJSON(parsed)

    // Mettre à jour la chanson avec les lyrics synchronisées
    const updatedChanson = await prisma.chanson.update({
      where: { id_chanson: parseInt(chansonId) },
      data: {
        lyrics_synchronises: lyricsJSON,
        // Stocker aussi l'URL du fichier original
        // On peut ajouter un champ dans le schéma ou utiliser un JSON
      }
    })

    return NextResponse.json({
      success: true,
      chanson: updatedChanson,
      parsed: {
        format: parsed.format,
        linesCount: parsed.lines.length,
        preview: parsed.lines.slice(0, 5)
      },
      file: {
        url: fileUrl,
        path: filePath,
        name: file.name,
        size: file.size,
        type: file.type
      }
    })
  } catch (error: any) {
    console.error('Erreur upload lyrics:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'upload des lyrics' },
      { status: 500 }
    )
  }
})

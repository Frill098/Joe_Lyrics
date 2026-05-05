import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { lyricsFromJSON, generateLRCFile, parseLyrics } from '@/lib/lyrics-parser'
import { idParamSchema } from '@/lib/validations'
import { validateRouteParams, validateSearchParams } from '@/lib/validation-utils'
import { apiError } from '@/lib/api-response'
import { z } from 'zod'

const lyricsDownloadQuerySchema = z.object({
  format: z.enum(['lrc', 'txt', 'pdf']).default('lrc'),
})

// GET /api/lyrics/download/[chansonId] - Télécharger les lyrics au format LRC
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ chansonId: string }> }
) {
  try {
    const { chansonId } = await params
    
    // Validation des paramètres de route
    const paramsValidation = validateRouteParams({ id: chansonId }, idParamSchema)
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

    // Parser les paroles - peut être JSON ou LRC
    let lines
    try {
      // Essayer d'abord comme JSON (nouveau format)
      lines = lyricsFromJSON(chanson.lyrics_synchronises)
      
      // Si le tableau est vide, essayer de parser comme LRC (ancien format)
      if (lines.length === 0) {
        const parsed = parseLyrics(chanson.lyrics_synchronises)
        lines = parsed.lines
      }
    } catch {
      // Si JSON échoue, parser comme LRC
      const parsed = parseLyrics(chanson.lyrics_synchronises)
      lines = parsed.lines
    }

    if (lines.length === 0) {
      return apiError('Les paroles sont vides ou mal formatées', 404)
    }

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

    // Format PDF
    if (format === 'pdf') {
      try {
        console.log('🔍 Début génération PDF pour:', chanson.titre)
        console.log('📝 Nombre de lignes:', lines.length)
        
        // Utiliser le générateur PDF isolé
        const { generateLyricsPDF } = await import('@/lib/pdf-generator')
        
        console.log('🎨 Génération du PDF...')
        const pdfBuffer = await generateLyricsPDF(
          chanson.titre,
          chanson.artiste.nom,
          lines
        )
        
        console.log('✅ PDF généré avec succès, taille:', pdfBuffer.length, 'bytes')

        return new NextResponse(new Uint8Array(pdfBuffer), {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${fileName}.pdf"`,
            'Content-Length': String(pdfBuffer.length),
          },
        })
      } catch (pdfError) {
        console.error('❌ Erreur génération PDF:', pdfError)
        console.error('Stack trace:', (pdfError as Error).stack)
        console.error('Message:', (pdfError as Error).message)
        
        // Retourner une erreur détaillée
        const errorMessage = pdfError instanceof Error 
          ? `Erreur PDF: ${pdfError.message}` 
          : 'Erreur lors de la génération du PDF'
        
        return apiError(errorMessage, 500)
      }
    }

    return apiError('Format non supporté. Utilisez: lrc, txt ou pdf', 400)
  } catch (error) {
    console.error('Erreur download lyrics:', error)
    return apiError('Erreur lors du téléchargement des lyrics', 500)
  }
}

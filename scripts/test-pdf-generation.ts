import { prisma } from '@/lib/prisma'
import { lyricsFromJSON, parseLyrics } from '@/lib/lyrics-parser'

async function testPDFGeneration() {
  try {
    console.log('🔍 Recherche d\'une chanson avec des paroles...')
    
    const chanson = await prisma.chanson.findFirst({
      where: {
        lyrics_synchronises: {
          not: null
        }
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

    if (!chanson) {
      console.error('❌ Aucune chanson avec des paroles trouvée')
      return
    }

    console.log('✅ Chanson trouvée:', chanson.titre, 'par', chanson.artiste.nom)
    console.log('📝 ID:', chanson.id_chanson)

    if (!chanson.lyrics_synchronises) {
      console.error('❌ Pas de paroles synchronisées')
      return
    }

    console.log('\n🔍 Parsing des paroles...')
    
    // Parser les paroles - peut être JSON ou LRC
    let lines
    try {
      // Essayer d'abord comme JSON (nouveau format)
      lines = lyricsFromJSON(chanson.lyrics_synchronises)
      
      // Si le tableau est vide, essayer de parser comme LRC (ancien format)
      if (lines.length === 0) {
        console.log('⚠️ JSON vide, essai du parser LRC...')
        const parsed = parseLyrics(chanson.lyrics_synchronises)
        lines = parsed.lines
      }
    } catch {
      // Si JSON échoue, parser comme LRC
      console.log('⚠️ JSON invalide, utilisation du parser LRC...')
      const parsed = parseLyrics(chanson.lyrics_synchronises)
      lines = parsed.lines
    }
    
    console.log('✅ Nombre de lignes:', lines.length)
    if (lines.length > 0) {
      console.log('📄 Premières lignes:', lines.slice(0, 3))
    } else {
      console.error('❌ Aucune ligne parsée!')
      return
    }

    console.log('\n📦 Import des modules PDF...')
    const React = await import('react')
    console.log('✅ React importé')
    
    const { renderToBuffer } = await import('@react-pdf/renderer')
    console.log('✅ renderToBuffer importé')
    
    const LyricsPDFDocument = (await import('@/components/pdf/LyricsPDFDocument')).default
    console.log('✅ LyricsPDFDocument importé')

    console.log('\n🏗️ Création de l\'élément React...')
    const element = React.createElement(LyricsPDFDocument, {
      titre: chanson.titre,
      artiste: chanson.artiste.nom,
      lines: lines,
    })
    console.log('✅ Élément créé')

    console.log('\n🎨 Génération du PDF...')
    const startTime = Date.now()
    const pdfBuffer = await renderToBuffer(element as any)
    const endTime = Date.now()
    
    console.log('✅ PDF généré avec succès!')
    console.log('📊 Taille du buffer:', pdfBuffer.length, 'bytes')
    console.log('⏱️ Temps de génération:', endTime - startTime, 'ms')

    // Sauvegarder le PDF pour vérification
    const fs = await import('fs')
    const path = await import('path')
    const outputPath = path.join(process.cwd(), '.kiro_tmp', `test-${chanson.slug}.pdf`)
    
    // Créer le dossier si nécessaire
    const dir = path.dirname(outputPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    
    fs.writeFileSync(outputPath, pdfBuffer)
    console.log('💾 PDF sauvegardé:', outputPath)

    console.log('\n✅ Test réussi! Le PDF peut être généré correctement.')
    console.log('🔗 URL de test: http://localhost:3000/api/lyrics/download/' + chanson.id_chanson + '?format=pdf')

  } catch (error) {
    console.error('❌ Erreur lors du test:', error)
    if (error instanceof Error) {
      console.error('Message:', error.message)
      console.error('Stack:', error.stack)
    }
  } finally {
    await prisma.$disconnect()
  }
}

testPDFGeneration()

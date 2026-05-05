import { prisma } from '@/lib/prisma'

async function testDownloadAPI() {
  try {
    console.log('🔍 Recherche d\'une chanson avec des paroles...\n')
    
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
      }
    })

    if (!chanson) {
      console.error('❌ Aucune chanson avec des paroles trouvée')
      return
    }

    console.log('✅ Chanson trouvée:', chanson.titre)
    console.log('📝 ID:', chanson.id_chanson)
    console.log('🔗 Slug:', chanson.slug)
    console.log('')

    const baseUrl = 'http://localhost:3000'
    const formats = ['lrc', 'txt', 'pdf']

    for (const format of formats) {
      const url = `${baseUrl}/api/lyrics/download/${chanson.id_chanson}?format=${format}`
      console.log(`\n📥 Test téléchargement ${format.toUpperCase()}...`)
      console.log(`🔗 URL: ${url}`)

      try {
        const response = await fetch(url)
        
        console.log(`📊 Status: ${response.status} ${response.statusText}`)
        console.log(`📋 Content-Type: ${response.headers.get('content-type')}`)
        console.log(`📋 Content-Disposition: ${response.headers.get('content-disposition')}`)

        if (response.ok) {
          const blob = await response.blob()
          console.log(`✅ Téléchargement réussi - Taille: ${blob.size} bytes`)
          
          // Sauvegarder pour vérification
          const fs = await import('fs')
          const path = await import('path')
          const outputPath = path.join(process.cwd(), '.kiro_tmp', `test-download-${chanson.slug}.${format}`)
          
          const buffer = Buffer.from(await blob.arrayBuffer())
          fs.writeFileSync(outputPath, buffer)
          console.log(`💾 Fichier sauvegardé: ${outputPath}`)
        } else {
          const text = await response.text()
          console.log(`❌ Erreur: ${text}`)
        }
      } catch (error) {
        console.error(`❌ Erreur de requête:`, error)
      }
    }

    console.log('\n✅ Tests terminés!')

  } catch (error) {
    console.error('❌ Erreur:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testDownloadAPI()

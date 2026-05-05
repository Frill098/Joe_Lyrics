import { prisma } from '@/lib/prisma'

async function checkLyricsData() {
  try {
    console.log('🔍 Vérification des données de paroles...\n')
    
    const chansons = await prisma.chanson.findMany({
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
      },
      take: 5
    })

    console.log(`✅ Trouvé ${chansons.length} chanson(s) avec des paroles\n`)

    for (const chanson of chansons) {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log(`📝 ${chanson.titre} - ${chanson.artiste.nom}`)
      console.log(`🆔 ID: ${chanson.id_chanson}`)
      console.log(`🔗 Slug: ${chanson.slug}`)
      
      if (chanson.lyrics_synchronises) {
        console.log(`📊 Type: ${typeof chanson.lyrics_synchronises}`)
        console.log(`📏 Longueur: ${chanson.lyrics_synchronises.length} caractères`)
        
        // Afficher un extrait
        const preview = chanson.lyrics_synchronises.substring(0, 200)
        console.log(`👀 Aperçu: ${preview}${chanson.lyrics_synchronises.length > 200 ? '...' : ''}`)
        
        // Essayer de parser
        try {
          const parsed = JSON.parse(chanson.lyrics_synchronises)
          console.log(`✅ JSON valide`)
          console.log(`📊 Type parsé: ${Array.isArray(parsed) ? 'Array' : typeof parsed}`)
          
          if (Array.isArray(parsed)) {
            console.log(`📊 Nombre d'éléments: ${parsed.length}`)
            if (parsed.length > 0) {
              console.log(`📄 Premier élément:`, JSON.stringify(parsed[0], null, 2))
            }
          } else {
            console.log(`⚠️ Le JSON n'est pas un tableau!`)
            console.log(`📄 Contenu:`, JSON.stringify(parsed, null, 2).substring(0, 200))
          }
        } catch (error) {
          console.log(`❌ Erreur de parsing JSON:`, error)
        }
      } else {
        console.log(`⚠️ lyrics_synchronises est null`)
      }
      
      console.log('')
    }

  } catch (error) {
    console.error('❌ Erreur:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkLyricsData()

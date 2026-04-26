import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function copyAlbumCoversToSongs() {
  console.log('🎵 COPIE DES COUVERTURES D\'ALBUMS VERS LES CHANSONS\n')
  console.log('=' .repeat(60))

  try {
    // Récupérer toutes les chansons avec leurs albums
    const chansons = await prisma.chanson.findMany({
      where: {
        image_url: null, // Seulement les chansons sans image
        album: {
          couverture: { not: null } // Qui ont un album avec couverture
        }
      },
      include: {
        album: true,
        artiste: true
      }
    })

    console.log(`\n📀 ${chansons.length} chansons à mettre à jour\n`)

    let updated = 0
    for (const chanson of chansons) {
      if (chanson.album?.couverture) {
        await prisma.chanson.update({
          where: { id_chanson: chanson.id_chanson },
          data: { image_url: chanson.album.couverture }
        })
        
        console.log(`✅ ${chanson.titre} - ${chanson.artiste.nom}`)
        console.log(`   Image copiée: ${chanson.album.couverture.substring(0, 50)}...`)
        updated++
      }
    }

    console.log('\n' + '='.repeat(60))
    console.log(`\n✅ ${updated} chansons mises à jour avec succès!`)
    console.log(`\n📊 RÉSUMÉ:`)
    console.log(`   - Chansons mises à jour: ${updated}`)
    console.log(`   - Chansons restantes sans image: ${chansons.length - updated}`)

  } catch (error) {
    console.error('❌ Erreur:', error)
  } finally {
    await prisma.$disconnect()
  }
}

copyAlbumCoversToSongs()

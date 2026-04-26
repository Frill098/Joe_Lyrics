import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function checkImages() {
  console.log('🔍 Vérification des images...\n')

  // Vérifier les chansons
  const chansons = await prisma.chanson.findMany({
    include: {
      album: true,
      artiste: true
    },
    take: 10
  })

  console.log('📀 CHANSONS (10 premières):')
  chansons.forEach(c => {
    console.log(`  - ${c.titre}`)
    console.log(`    image_url: ${c.image_url || 'NULL'}`)
    console.log(`    album.couverture: ${c.album?.couverture || 'NULL'}`)
    console.log(`    artiste.photo: ${c.artiste?.photo || 'NULL'}`)
    console.log('')
  })

  // Vérifier les albums
  const albums = await prisma.album.findMany({ take: 5 })
  console.log('\n💿 ALBUMS (5 premiers):')
  albums.forEach(a => {
    console.log(`  - ${a.titre}`)
    console.log(`    couverture: ${a.couverture || 'NULL'}`)
    console.log('')
  })

  // Vérifier les artistes
  const artistes = await prisma.artiste.findMany({ take: 5 })
  console.log('\n🎤 ARTISTES (5 premiers):')
  artistes.forEach(a => {
    console.log(`  - ${a.nom}`)
    console.log(`    photo: ${a.photo || 'NULL'}`)
    console.log('')
  })

  // Vérifier les articles
  const articles = await prisma.article.findMany({ take: 5 })
  console.log('\n📰 ARTICLES (5 premiers):')
  articles.forEach(a => {
    console.log(`  - ${a.titre}`)
    console.log(`    image_url: ${a.image_url || 'NULL'}`)
    console.log('')
  })

  await prisma.$disconnect()
}

checkImages().catch(console.error)

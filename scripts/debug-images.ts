import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function debugImages() {
  console.log('🔍 DIAGNOSTIC DES IMAGES\n')
  console.log('=' .repeat(60))

  // 1. Vérifier les chansons
  console.log('\n📀 CHANSONS (10 premières):')
  const chansons = await prisma.chanson.findMany({
    take: 10,
    include: {
      artiste: true,
      album: true
    }
  })

  chansons.forEach((c, i) => {
    console.log(`\n${i + 1}. ${c.titre}`)
    console.log(`   - image_url: ${c.image_url || '❌ NULL'}`)
    console.log(`   - album: ${c.album?.titre || 'Aucun'}`)
    console.log(`   - album.couverture: ${c.album?.couverture || '❌ NULL'}`)
    console.log(`   - artiste: ${c.artiste.nom}`)
  })

  // 2. Statistiques
  const totalChansons = await prisma.chanson.count()
  const chansonsAvecImage = await prisma.chanson.count({
    where: { image_url: { not: null } }
  })
  const chansonsSansImage = totalChansons - chansonsAvecImage

  console.log('\n' + '='.repeat(60))
  console.log('\n📊 STATISTIQUES CHANSONS:')
  console.log(`   Total: ${totalChansons}`)
  console.log(`   Avec image_url: ${chansonsAvecImage} (${Math.round(chansonsAvecImage/totalChansons*100)}%)`)
  console.log(`   Sans image_url: ${chansonsSansImage} (${Math.round(chansonsSansImage/totalChansons*100)}%)`)

  // 3. Vérifier les albums
  console.log('\n' + '='.repeat(60))
  console.log('\n💿 ALBUMS (10 premiers):')
  const albums = await prisma.album.findMany({
    take: 10,
    include: {
      artiste: true
    }
  })

  albums.forEach((a, i) => {
    console.log(`\n${i + 1}. ${a.titre}`)
    console.log(`   - couverture: ${a.couverture || '❌ NULL'}`)
    console.log(`   - artiste: ${a.artiste.nom}`)
  })

  const totalAlbums = await prisma.album.count()
  const albumsAvecCouverture = await prisma.album.count({
    where: { couverture: { not: null } }
  })
  const albumsSansCouverture = totalAlbums - albumsAvecCouverture

  console.log('\n' + '='.repeat(60))
  console.log('\n📊 STATISTIQUES ALBUMS:')
  console.log(`   Total: ${totalAlbums}`)
  console.log(`   Avec couverture: ${albumsAvecCouverture} (${Math.round(albumsAvecCouverture/totalAlbums*100)}%)`)
  console.log(`   Sans couverture: ${albumsSansCouverture} (${Math.round(albumsSansCouverture/totalAlbums*100)}%)`)

  // 4. Vérifier les artistes
  console.log('\n' + '='.repeat(60))
  console.log('\n👤 ARTISTES (10 premiers):')
  const artistes = await prisma.artiste.findMany({
    take: 10
  })

  artistes.forEach((a, i) => {
    console.log(`\n${i + 1}. ${a.nom}`)
    console.log(`   - photo: ${a.photo || '❌ NULL'}`)
  })

  const totalArtistes = await prisma.artiste.count()
  const artistesAvecPhoto = await prisma.artiste.count({
    where: { photo: { not: null } }
  })
  const artistesSansPhoto = totalArtistes - artistesAvecPhoto

  console.log('\n' + '='.repeat(60))
  console.log('\n📊 STATISTIQUES ARTISTES:')
  console.log(`   Total: ${totalArtistes}`)
  console.log(`   Avec photo: ${artistesAvecPhoto} (${Math.round(artistesAvecPhoto/totalArtistes*100)}%)`)
  console.log(`   Sans photo: ${artistesSansPhoto} (${Math.round(artistesSansPhoto/totalArtistes*100)}%)`)

  // 5. Vérifier les articles
  console.log('\n' + '='.repeat(60))
  console.log('\n📰 ARTICLES (5 premiers):')
  const articles = await prisma.article.findMany({
    take: 5
  })

  articles.forEach((a, i) => {
    console.log(`\n${i + 1}. ${a.titre}`)
    console.log(`   - image_url: ${a.image_url || '❌ NULL'}`)
  })

  const totalArticles = await prisma.article.count()
  const articlesAvecImage = await prisma.article.count({
    where: { image_url: { not: null } }
  })
  const articlesSansImage = totalArticles - articlesAvecImage

  console.log('\n' + '='.repeat(60))
  console.log('\n📊 STATISTIQUES ARTICLES:')
  console.log(`   Total: ${totalArticles}`)
  console.log(`   Avec image_url: ${articlesAvecImage} (${Math.round(articlesAvecImage/totalArticles*100)}%)`)
  console.log(`   Sans image_url: ${articlesSansImage} (${Math.round(articlesSansImage/totalArticles*100)}%)`)

  console.log('\n' + '='.repeat(60))
  console.log('\n✅ DIAGNOSTIC TERMINÉ\n')

  await prisma.$disconnect()
}

debugImages().catch(console.error)

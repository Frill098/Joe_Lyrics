import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Début du seeding...')

  // Nettoyer la base de données
  await prisma.ecoute.deleteMany()
  await prisma.commentaire.deleteMany()
  await prisma.favori.deleteMany()
  await prisma.abonnement.deleteMany()
  await prisma.article.deleteMany()
  await prisma.chanson.deleteMany()
  await prisma.album.deleteMany()
  await prisma.evenement.deleteMany()
  await prisma.artiste.deleteMany()
  await prisma.utilisateur.deleteMany()

  console.log('✅ Base de données nettoyée')

  // Créer des utilisateurs
  const admin = await prisma.utilisateur.create({
    data: {
      nom: 'Admin',
      email: 'admin@example.com',
      mot_de_passe: 'admin123', // À hasher en production
      role: 'admin'
    }
  })

  const user1 = await prisma.utilisateur.create({
    data: {
      nom: 'Jean Dupont',
      email: 'jean@example.com',
      mot_de_passe: 'password123'
    }
  })

  const user2 = await prisma.utilisateur.create({
    data: {
      nom: 'Marie Martin',
      email: 'marie@example.com',
      mot_de_passe: 'password123'
    }
  })

  console.log('✅ Utilisateurs créés')

  // Créer des artistes
  const youssoupha = await prisma.artiste.create({
    data: {
      nom: 'Youssoupha',
      slug: 'youssoupha',
      biographie: 'Rappeur français d\'origine congolaise, connu pour ses textes engagés.',
      liens_sociaux: {
        instagram: '@youssoupha',
        twitter: '@youssoupha'
      }
    }
  })

  const nekfeu = await prisma.artiste.create({
    data: {
      nom: 'Nekfeu',
      slug: 'nekfeu',
      biographie: 'Rappeur et acteur français, membre du collectif 1995.',
      liens_sociaux: {
        instagram: '@nekfeu',
        twitter: '@nekfeu'
      }
    }
  })

  const orelsan = await prisma.artiste.create({
    data: {
      nom: 'Orelsan',
      slug: 'orelsan',
      biographie: 'Rappeur, réalisateur et acteur français originaire de Caen.',
      liens_sociaux: {
        instagram: '@orelsan',
        twitter: '@orelsan'
      }
    }
  })

  console.log('✅ Artistes créés')

  // Créer des albums
  const noirDesir = await prisma.album.create({
    data: {
      id_artiste: youssoupha.id_artiste,
      titre: 'Noir Désir',
      slug: 'noir-desir',
      annee_sortie: 2011,
      description: 'Premier album studio de Youssoupha'
    }
  })

  const feuAlbum = await prisma.album.create({
    data: {
      id_artiste: nekfeu.id_artiste,
      titre: 'Feu',
      slug: 'feu',
      annee_sortie: 2015,
      description: 'Premier album solo de Nekfeu'
    }
  })

  const civilisation = await prisma.album.create({
    data: {
      id_artiste: orelsan.id_artiste,
      titre: 'Civilisation',
      slug: 'civilisation',
      annee_sortie: 2021,
      description: 'Quatrième album studio d\'Orelsan'
    }
  })

  console.log('✅ Albums créés')

  // Créer des chansons
  const dreamin = await prisma.chanson.create({
    data: {
      id_artiste: youssoupha.id_artiste,
      id_album: noirDesir.id_album,
      titre: 'Dreamin\'',
      slug: 'dreamin',
      youtube_url: 'https://youtube.com/watch?v=xxx',
      est_single: false
    }
  })

  const onVerra = await prisma.chanson.create({
    data: {
      id_artiste: nekfeu.id_artiste,
      id_album: feuAlbum.id_album,
      titre: 'On Verra',
      slug: 'on-verra',
      youtube_url: 'https://youtube.com/watch?v=yyy',
      est_single: true
    }
  })

  const laPluie = await prisma.chanson.create({
    data: {
      id_artiste: orelsan.id_artiste,
      id_album: civilisation.id_album,
      titre: 'La Pluie',
      slug: 'la-pluie',
      youtube_url: 'https://youtube.com/watch?v=zzz',
      est_single: false
    }
  })

  console.log('✅ Chansons créées')

  // Créer des abonnements
  await prisma.abonnement.createMany({
    data: [
      { id_utilisateur: user1.id_utilisateur, id_artiste: youssoupha.id_artiste },
      { id_utilisateur: user1.id_utilisateur, id_artiste: nekfeu.id_artiste },
      { id_utilisateur: user2.id_utilisateur, id_artiste: orelsan.id_artiste }
    ]
  })

  console.log('✅ Abonnements créés')

  // Créer des commentaires
  await prisma.commentaire.createMany({
    data: [
      {
        id_utilisateur: user1.id_utilisateur,
        id_chanson: dreamin.id_chanson,
        contenu: 'Excellent morceau ! Les paroles sont profondes.'
      },
      {
        id_utilisateur: user2.id_utilisateur,
        id_chanson: onVerra.id_chanson,
        contenu: 'Un classique de Nekfeu, toujours aussi bon.'
      }
    ]
  })

  console.log('✅ Commentaires créés')

  // Créer des favoris
  await prisma.favori.createMany({
    data: [
      {
        id_utilisateur: user1.id_utilisateur,
        id_cible: dreamin.id_chanson,
        type_cible: 'chanson'
      },
      {
        id_utilisateur: user1.id_utilisateur,
        id_cible: youssoupha.id_artiste,
        type_cible: 'artiste'
      }
    ]
  })

  console.log('✅ Favoris créés')

  // Créer des écoutes
  await prisma.ecoute.createMany({
    data: [
      { id_utilisateur: user1.id_utilisateur, id_chanson: dreamin.id_chanson },
      { id_utilisateur: user1.id_utilisateur, id_chanson: onVerra.id_chanson },
      { id_utilisateur: user2.id_utilisateur, id_chanson: laPluie.id_chanson },
      { id_utilisateur: user2.id_utilisateur, id_chanson: dreamin.id_chanson }
    ]
  })

  console.log('✅ Écoutes créées')

  // Créer des articles
  await prisma.article.createMany({
    data: [
      {
        id_utilisateur: admin.id_utilisateur,
        titre: 'Youssoupha annonce une nouvelle tournée',
        slug: 'youssoupha-nouvelle-tournee',
        contenu: 'Le rappeur Youssoupha vient d\'annoncer une tournée exceptionnelle...'
      },
      {
        id_utilisateur: admin.id_utilisateur,
        titre: 'Nekfeu de retour avec un nouvel album',
        slug: 'nekfeu-nouvel-album',
        contenu: 'Après plusieurs années d\'absence, Nekfeu revient avec...'
      }
    ]
  })

  console.log('✅ Articles créés')

  // Créer des événements
  const event1 = await prisma.evenement.create({
    data: {
      titre: 'Concert Youssoupha - Paris',
      description: 'Concert exceptionnel au Zénith de Paris',
      date_evenement: new Date('2026-06-15T20:00:00Z'),
      lieu: 'Zénith de Paris',
      artistes: {
        connect: [{ id_artiste: youssoupha.id_artiste }]
      }
    }
  })

  const event2 = await prisma.evenement.create({
    data: {
      titre: 'Festival Hip-Hop',
      description: 'Festival avec plusieurs artistes',
      date_evenement: new Date('2026-07-20T18:00:00Z'),
      lieu: 'Accor Arena',
      artistes: {
        connect: [
          { id_artiste: nekfeu.id_artiste },
          { id_artiste: orelsan.id_artiste }
        ]
      }
    }
  })

  console.log('✅ Événements créés')

  console.log('🎉 Seeding terminé avec succès !')
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

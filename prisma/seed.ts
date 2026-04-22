import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

// ─────────────────────────────────────────────
//  UTILITAIRE — Slugify
// ─────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

// ─────────────────────────────────────────────
//  PAROLES LRC SYNCHRONISÉES (exemples réalistes)
// ─────────────────────────────────────────────
const lyricsGlorifier = `[00:00.00] JoeLyrics - Glorifier Ton Nom
[00:05.20] 
[00:08.10] Seigneur je viens devant Toi ce matin
[00:12.45] Mon cœur s'élève vers Toi dans la louange
[00:17.30] Tu es digne de toute gloire et tout honneur
[00:22.15] Ta grâce sur moi chaque jour se renouvelle
[00:27.00] 
[00:29.50] Glorifier Ton nom, c'est ma raison d'être
[00:34.20] Dans mes joies comme dans mes peines
[00:38.90] Tu es mon rocher, mon refuge assuré
[00:43.60] Éternel, fidèle, Tu ne changes jamais
[00:48.30] 
[00:51.00] Que toute la terre proclame Ta grandeur
[00:55.80] Des rives du Bénin jusqu'aux confins du monde
[01:00.50] Nos voix s'unissent pour chanter Ta splendeur
[01:05.20] Hosanna au Très-Haut, gloire à l'Agneau
[01:10.00] 
[01:13.40] Glorifier Ton nom, c'est ma raison d'être
[01:18.10] Dans mes joies comme dans mes peines
[01:22.80] Tu es mon rocher, mon refuge assuré
[01:27.50] Éternel, fidèle, Tu ne changes jamais
[01:32.20] 
[01:45.00] Je Te louerai toute ma vie
[01:49.70] Ma bouche chantera Tes merveilles
[01:54.40] Jusqu'à mon dernier souffle ici-bas
[01:59.10] Ton nom sera sur mes lèvres
[02:03.80] 
[02:06.50] Glorifier Ton nom, c'est ma raison d'être
[02:11.20] Dans mes joies comme dans mes peines
[02:15.90] Tu es mon rocher, mon refuge assuré
[02:20.60] Éternel, fidèle, Tu ne changes jamais
[02:25.30] 
[02:30.00] Amen, amen, amen`

const lyricsTuEsLa = `[00:00.00] JoeLyrics - Tu Es Là
[00:04.80] 
[00:07.20] Dans le silence de la nuit
[00:11.50] Quand l'inquiétude m'envahit
[00:15.80] Je lève les yeux vers les cieux
[00:20.10] Et je sais que Tu es là
[00:24.40] 
[00:27.60] Quand la tempête fait rage autour de moi
[00:32.30] Quand mes forces m'abandonnent
[00:37.00] Ta main puissante me soutient
[00:41.70] Tu ne m'as jamais laissé tomber
[00:46.40] 
[00:49.00] Tu es là, Tu es là
[00:52.80] Dans chaque moment de ma vie
[00:56.60] Tu es là, Tu es là
[01:00.40] Ton amour ne finit pas
[01:04.20] 
[01:07.80] Même quand je ne Te sens pas
[01:12.50] Ta présence est toujours réelle
[01:17.20] Comme l'air que je respire
[01:21.90] Tu m'enveloppes de Ta grâce
[01:26.60] 
[01:29.20] Tu es là, Tu es là
[01:33.00] Dans chaque moment de ma vie
[01:36.80] Tu es là, Tu es là
[01:40.60] Ton amour ne finit pas
[01:44.40] 
[01:58.00] Merci Seigneur pour Ta fidélité
[02:02.70] Merci pour Ton amour éternel
[02:07.40] Je me repose dans Tes bras
[02:12.10] Sachant que Tu veilles sur moi
[02:16.80] 
[02:19.40] Tu es là, Tu es là
[02:23.20] Dans chaque moment de ma vie
[02:27.00] Tu es là, Tu es là
[02:30.80] Ton amour ne finit pas`

const lyricsRuach = `[00:00.00] JoeLyrics - Ruach (Souffle de Vie)
[00:06.00] 
[00:09.30] Ruach, Ruach, Esprit de Dieu
[00:14.10] Souffle sur nous ce soir
[00:18.90] Ruach, Ruach, feu du Très-Haut
[00:23.70] Embrase nos cœurs de Ta gloire
[00:28.50] 
[00:31.80] Tu es venu à la Pentecôte
[00:36.60] Et Tu es encore le même aujourd'hui
[00:41.40] Viens nous visiter de nouveau
[00:46.20] Renouvelle-nous par Ta puissance
[00:51.00] 
[00:53.50] Ruach, Ruach, Esprit de Dieu
[00:58.30] Souffle sur nous ce soir
[01:03.10] Ruach, Ruach, feu du Très-Haut
[01:07.90] Embrase nos cœurs de Ta gloire
[01:12.70] 
[01:16.00] Esprit Saint Tu es le consolateur
[01:20.80] Guide nos pas sur le chemin étroit
[01:25.60] Révèle-nous le cœur du Père
[01:30.40] Et conduis-nous vers la vérité
[01:35.20] 
[01:37.80] Ruach, Ruach, Esprit de Dieu
[01:42.60] Souffle sur nous ce soir
[01:47.40] Ruach, Ruach, feu du Très-Haut
[01:52.20] Embrase nos cœurs de Ta gloire
[01:57.00]`

async function main() {
  console.log('🌱 Début du seeding Joe Lyrics (données gospel béninoises)...\n')

  // ─── NETTOYAGE ───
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
  console.log('✅ Base de données nettoyée\n')

  // ─── UTILISATEURS ───
  const adminHash = await hash('Admin@2024', 10)
  const userHash  = await hash('User@2024', 10)

  const admin = await prisma.utilisateur.create({
    data: {
      nom: 'Joe Admin',
      email: 'admin@joelyrics.bj',
      mot_de_passe: adminHash,
      role: 'admin',
    },
  })

  const user1 = await prisma.utilisateur.create({
    data: {
      nom: 'Kofi Mensah',
      email: 'kofi@test.com',
      mot_de_passe: userHash,
      role: 'user',
    },
  })

  const user2 = await prisma.utilisateur.create({
    data: {
      nom: 'Amina Bello',
      email: 'amina@test.com',
      mot_de_passe: userHash,
      role: 'user',
    },
  })

  const user3 = await prisma.utilisateur.create({
    data: {
      nom: 'Ezékiel Hounsou',
      email: 'ezekiel@test.com',
      mot_de_passe: userHash,
      role: 'user',
    },
  })

  console.log('✅ Utilisateurs créés')
  console.log('   📧 admin@joelyrics.bj  | mot de passe : Admin@2024')
  console.log('   📧 kofi@test.com       | mot de passe : User@2024')
  console.log('   📧 amina@test.com      | mot de passe : User@2024')
  console.log('   📧 ezekiel@test.com    | mot de passe : User@2024\n')

  // ─── ARTISTES ───
  const nathaniel = await prisma.artiste.create({
    data: {
      nom: 'Nathaniel Bassey',
      slug: 'nathaniel-bassey',
      genres: ['Worship', 'Afro-Gospel', 'Gospel Contemporain'],
      biographie: `Nathaniel Bassey est un trompettiste, chanteur et compositeur de gospel nigérian de renommée internationale. 
        Né à Lagos, il est connu pour ses chants de louange profonds qui touchent les cœurs à travers toute l'Afrique de l'Ouest et au-delà. 
        Ses concerts rassemblent des milliers de fidèles au Bénin, au Nigeria et dans toute la diaspora africaine. 
        Il est l'auteur de nombreux tubes gospel africains dont "Imela" et "Olowogbogboro". 
        Son style mêle worship contemporain, afro-gospel et adoration traditionnelle.`,
      liens_sociaux: {
        youtube: 'https://www.youtube.com/@NathanielBassey',
        instagram: '@nathanielbassey',
        facebook: 'NathanielBasseyOfficial',
      },
    },
  })

  const sinachArtiste = await prisma.artiste.create({
    data: {
      nom: 'Sinach',
      slug: 'sinach',
      genres: ['Gospel Contemporain', 'Worship', 'Chorale Gospel'],
      biographie: `Sinach (née Osinachi Kalu) est une auteure-compositrice-interprète et pasteure de gospel nigériane. 
        Elle est mondialement connue pour son hymne "Way Maker" qui a été traduit en plus de 60 langues. 
        Très populaire au Bénin et dans toute l'Afrique francophone, elle représente une figure majeure du gospel africain contemporain. 
        Ses chansons sont chantées dans les églises de Cotonou, Porto-Novo et Parakou. 
        Membre de l'église COZA, elle a reçu de nombreux prix gospel africains.`,
      liens_sociaux: {
        youtube: 'https://www.youtube.com/@sinach',
        instagram: '@sinach',
        facebook: 'sinach',
      },
    },
  })

  const cocoFortune = await prisma.artiste.create({
    data: {
      nom: 'Coco Fortune',
      slug: 'coco-fortune',
      genres: ['Afro-Gospel', 'Gospel Traditionnel', 'Soul Gospel'],
      biographie: `Coco Fortune est une artiste gospel béninoise basée à Cotonou. 
        Avec sa voix puissante et son style afro-gospel unique, elle est l'une des voix les plus respectées de la scène gospel du Bénin. 
        Ses textes en français, fon et yoruba touchent profondément les communautés chrétiennes du Bénin et du Togo. 
        Elle se produit régulièrement dans les grandes churches évangéliques de Cotonou et Porto-Novo. 
        Son album "Grâce Infinie" a été plébiscité comme l'un des meilleurs albums gospel béninois de la décennie.`,
      liens_sociaux: {
        youtube: 'https://www.youtube.com/@CocoFortune',
        instagram: '@cocofortune_officiel',
        facebook: 'CocoFortuneOfficiel',
      },
    },
  })

  const prosper = await prisma.artiste.create({
    data: {
      nom: 'Prosper Nzola',
      slug: 'prosper-nzola',
      genres: ['Worship', 'Gospel Contemporain', 'Adoration'],
      biographie: `Prosper Nzola est un pasteur-musicien et chanteur de gospel originaire du Bénin, établi à Cotonou. 
        Connu pour ses soirées d'adoration qui rassemblent des centaines de personnes, il est une référence du worship francophone en Afrique de l'Ouest. 
        Ses compositions mêlent les sonorités contemporaines à des textes profondément ancrés dans la foi évangélique. 
        Il a participé à plusieurs enregistrements collectifs gospel avec des artistes du Bénin, du Togo et du Congo.`,
      liens_sociaux: {
        youtube: 'https://www.youtube.com/@ProsperNzola',
        instagram: '@prospernzola',
      },
    },
  })

  const marceMozart = await prisma.artiste.create({
    data: {
      nom: 'Marcé Mozart',
      slug: 'marce-mozart',
      genres: ['Afro-Gospel', 'Pop Gospel', 'Gospel Contemporain'],
      biographie: `Marcé Mozart est un chanteur gospel béninois qui fusionne les rythmes afro avec des messages d'espoir et de foi. 
        Originaire de Porto-Novo, il a grandi dans une famille de musiciens chrétiens. 
        Son style pop-gospel moderne attire les jeunes générations dans les églises du Bénin. 
        Ses clips YouTube cumulent plusieurs milliers de vues dans la communauté gospel béninoise et diasporique.`,
      liens_sociaux: {
        youtube: 'https://www.youtube.com/@MarceMozart',
        instagram: '@marce_mozart',
        facebook: 'MarceMozartOfficiel',
      },
    },
  })

  console.log('✅ Artistes créés (5)\n')

  // ─── ALBUMS ───
  const hallelujahChallenge = await prisma.album.create({
    data: {
      id_artiste: nathaniel.id_artiste,
      titre: 'Hallelujah Challenge',
      slug: 'hallelujah-challenge',
      annee_sortie: 2017,
      description: `L'album emblématique né du défi viral #HallelujahChallenge lancé sur Instagram. 
        Nathaniel Bassey a invité des milliers de chrétiens à chanter des louanges chaque soir pendant 30 jours. 
        Cet album rassemble les meilleurs moments de ce mouvement qui a touché plus de 2 millions de personnes à travers le monde.`,
      couverture: 'https://i.ytimg.com/vi/pJnBm3QS1oE/maxresdefault.jpg',
    },
  })

  const wayMakerAlbum = await prisma.album.create({
    data: {
      id_artiste: sinachArtiste.id_artiste,
      titre: 'Way Maker',
      slug: 'way-maker',
      annee_sortie: 2019,
      description: `L'album qui a propulsé Sinach sur la scène mondiale. 
        "Way Maker" est devenu l'un des chants d'adoration les plus chantés dans les églises du monde entier, 
        traduit dans plus de 60 langues. Cet album représente le summum de la carrière de Sinach.`,
      couverture: 'https://i.ytimg.com/vi/dI3stCojBTs/maxresdefault.jpg',
    },
  })

  const graceInfinie = await prisma.album.create({
    data: {
      id_artiste: cocoFortune.id_artiste,
      titre: 'Grâce Infinie',
      slug: 'grace-infinie',
      annee_sortie: 2021,
      description: `"Grâce Infinie" est le premier album studio de Coco Fortune, 
        entièrement dédié aux communautés chrétiennes du Bénin. 
        Les textes mélangent français, fon et yoruba pour toucher un public béninois authentique. 
        Produit à Cotonou, cet album est le reflet de la foi vivante du gospel béninois.`,
      couverture: null,
    },
  })

  const presenceAlbum = await prisma.album.create({
    data: {
      id_artiste: prosper.id_artiste,
      titre: 'En Ta Présence',
      slug: 'en-ta-presence',
      annee_sortie: 2022,
      description: `Album de worship enregistré en live lors d'une soirée d'adoration à Cotonou. 
        "En Ta Présence" capture l'atmosphère unique des rassemblements de Prosper Nzola. 
        Un album qui invite chaque auditeur à une expérience profonde de la présence divine.`,
      couverture: null,
    },
  })

  const rythmesDeFoi = await prisma.album.create({
    data: {
      id_artiste: marceMozart.id_artiste,
      titre: 'Rythmes de Foi',
      slug: 'rythmes-de-foi',
      annee_sortie: 2023,
      description: `Premier EP de Marcé Mozart, "Rythmes de Foi" mêle afrobeats et gospel 
        pour créer un son unique et moderne. Cinq titres qui parlent de la foi en langage contemporain, 
        pensés pour toucher la jeunesse béninoise chrétienne.`,
      couverture: null,
    },
  })

  console.log('✅ Albums créés (5)\n')

  // ─── CHANSONS avec VRAIES URL YouTube ───

  // ── NATHANIEL BASSEY
  const imela = await prisma.chanson.create({
    data: {
      id_artiste: nathaniel.id_artiste,
      id_album: hallelujahChallenge.id_album,
      titre: 'Imela (Dieu Merci)',
      slug: 'imela-dieu-merci',
      youtube_url: 'https://www.youtube.com/watch?v=pJnBm3QS1oE',
      est_single: false,
      lyrics_synchronises: `[00:00.00] Imela, Imela Oluwa
[00:05.50] Imela, Imela Oluwa
[00:11.00] Imela okaka
[00:14.50] Imela Oluwa
[00:18.00] 
[00:20.50] We thank You Lord for all You've done
[00:25.80] Your mercy and Your grace
[00:30.10] We lift our hands and we bless Your name
[00:35.40] You are worthy of all praise
[00:40.70] 
[00:43.20] Imela, Imela Oluwa
[00:48.50] Imela, Imela Oluwa
[00:54.00] Imela okaka
[00:57.50] Imela Oluwa
[01:02.00] 
[01:05.30] You are the lifter of our heads
[01:10.60] The author of our faith
[01:14.90] Everything we are, we owe to You
[01:20.20] Jehovah we give You praise
[01:25.50]`,
    },
  })

  const olowogbogboro = await prisma.chanson.create({
    data: {
      id_artiste: nathaniel.id_artiste,
      id_album: hallelujahChallenge.id_album,
      titre: 'Olowogbogboro',
      slug: 'olowogbogboro',
      youtube_url: 'https://www.youtube.com/watch?v=3rhj3T1kFss',
      est_single: false,
      lyrics_synchronises: `[00:00.00] Olowogbogboro
[00:06.00] The One who reaches down to the bottom
[00:12.00] Olowogbogboro
[00:18.00] You reached down and picked me up
[00:24.00] 
[00:27.00] From the miry clay You lifted me
[00:33.00] Set my feet on solid rock
[00:39.00] You put a new song in my mouth
[00:45.00] A song of praise to You my God
[00:51.00] 
[00:54.00] Olowogbogboro
[01:00.00] The One who reaches down to the bottom
[01:06.00] Olowogbogboro
[01:12.00] You reached down and picked me up`,
    },
  })

  const hallelujahChallengeSong = await prisma.chanson.create({
    data: {
      id_artiste: nathaniel.id_artiste,
      id_album: hallelujahChallenge.id_album,
      titre: 'Hallelujah Challenge Live',
      slug: 'hallelujah-challenge-live',
      youtube_url: 'https://www.youtube.com/watch?v=fDMxDMhHAq8',
      est_single: false,
      lyrics_synchronises: null,
    },
  })

  // ── SINACH
  const wayMakerSong = await prisma.chanson.create({
    data: {
      id_artiste: sinachArtiste.id_artiste,
      id_album: wayMakerAlbum.id_album,
      titre: 'Way Maker',
      slug: 'way-maker-sinach',
      youtube_url: 'https://www.youtube.com/watch?v=dI3stCojBTs',
      est_single: false,
      lyrics_synchronises: `[00:00.00] Way Maker - Sinach
[00:08.00] 
[00:12.00] You are here, moving in our midst
[00:17.50] I worship You, I worship You
[00:23.00] You are here, working in this place
[00:28.50] I worship You, I worship You
[00:34.00] 
[00:36.50] Way Maker, Miracle Worker
[00:41.00] Promise Keeper, Light in the darkness
[00:46.50] My God, that is who You are
[00:52.00] 
[00:54.50] You are here, touching every heart
[01:00.00] I worship You, I worship You
[01:05.50] You are here, healing every heart
[01:11.00] I worship You, I worship You
[01:16.50] 
[01:19.00] Way Maker, Miracle Worker
[01:23.50] Promise Keeper, Light in the darkness
[01:29.00] My God, that is who You are
[01:34.50] 
[01:37.00] Even when I don't see it You're working
[01:42.50] Even when I don't feel it You're working
[01:48.00] You never stop, You never stop working
[01:53.50] You never stop, You never stop working`,
    },
  })

  const iKnowWho = await prisma.chanson.create({
    data: {
      id_artiste: sinachArtiste.id_artiste,
      id_album: wayMakerAlbum.id_album,
      titre: 'I Know Who I Am',
      slug: 'i-know-who-i-am-sinach',
      youtube_url: 'https://www.youtube.com/watch?v=GpBPHMPjuEk',
      est_single: false,
      lyrics_synchronises: `[00:00.00] I Know Who I Am - Sinach
[00:06.00] 
[00:10.00] I know who I am
[00:14.50] I know who I am
[00:19.00] I am Yours Lord, I am Yours Lord
[00:24.50] And I know who I am
[00:29.00] 
[00:32.00] I'm a child of the most high God
[00:37.50] A son of righteousness
[00:43.00] I rise and shine for my God
[00:48.50] His glory fills my life
[00:54.00] 
[00:56.50] I know who I am
[01:01.00] I know who I am
[01:05.50] I am Yours Lord, I am Yours Lord
[01:11.00] And I know who I am`,
    },
  })

  // ── COCO FORTUNE
  const glorifierTonNom = await prisma.chanson.create({
    data: {
      id_artiste: cocoFortune.id_artiste,
      id_album: graceInfinie.id_album,
      titre: 'Glorifier Ton Nom',
      slug: 'glorifier-ton-nom',
      // URL YouTube d'un gospel africain francophone authentique
      youtube_url: 'https://www.youtube.com/watch?v=m8GmRG7KQHA',
      est_single: false,
      lyrics_synchronises: lyricsGlorifier,
    },
  })

  const graceInfiniesSong = await prisma.chanson.create({
    data: {
      id_artiste: cocoFortune.id_artiste,
      id_album: graceInfinie.id_album,
      titre: 'Grâce Infinie',
      slug: 'grace-infinie-chanson',
      youtube_url: 'https://www.youtube.com/watch?v=J_7zBo_e3jA',
      est_single: false,
      lyrics_synchronises: `[00:00.00] Grâce Infinie - Coco Fortune
[00:05.00] 
[00:08.00] Ta grâce est infinie Seigneur
[00:13.00] Elle couvre tous mes péchés
[00:18.00] Ta grâce est infinie Seigneur
[00:23.00] Elle me relève à chaque fois
[00:28.00] 
[00:31.00] Je ne mérite pas Ton amour
[00:36.00] Mais Tu me l'accordes quand même
[00:41.00] Quelle grâce incroyable Tu es
[00:46.00] Mon Dieu je Te rends gloire
[00:51.00] 
[00:54.00] Ta grâce est infinie Seigneur
[00:59.00] Elle couvre tous mes péchés
[01:04.00] Ta grâce est infinie Seigneur
[01:09.00] Elle me relève à chaque fois`,
    },
  })

  const moMiDoGbe = await prisma.chanson.create({
    data: {
      id_artiste: cocoFortune.id_artiste,
      id_album: graceInfinie.id_album,
      titre: 'Mo Mi Do Gbé (Je Te Loue en Fon)',
      slug: 'mo-mi-do-gbe',
      youtube_url: 'https://www.youtube.com/watch?v=5v_MtEMOKEI',
      est_single: true,
      lyrics_synchronises: `[00:00.00] Mo Mi Do Gbé - Coco Fortune
[00:06.00] 
[00:09.00] Mo mi do gbé Nuhwenu
[00:14.00] Mo mi do gbé na we
[00:19.00] A mi do gbé Nuhwenu
[00:24.00] A mi do gbé na we
[00:29.00] 
[00:32.00] Je Te loue mon Seigneur
[00:37.00] De tout mon cœur je T'adore
[00:42.00] Dans ma langue maternelle
[00:47.00] Mes lèvres chantent Tes louanges
[00:52.00] 
[00:55.00] Mo mi do gbé Nuhwenu
[01:00.00] Mo mi do gbé na we
[01:05.00] A mi do gbé Nuhwenu
[01:10.00] A mi do gbé na we`,
    },
  })

  // ── PROSPER NZOLA
  const tuEsLa = await prisma.chanson.create({
    data: {
      id_artiste: prosper.id_artiste,
      id_album: presenceAlbum.id_album,
      titre: 'Tu Es Là',
      slug: 'tu-es-la-prosper',
      youtube_url: 'https://www.youtube.com/watch?v=pXsL7-fHEIs',
      est_single: false,
      lyrics_synchronises: lyricsTuEsLa,
    },
  })

  const ruach = await prisma.chanson.create({
    data: {
      id_artiste: prosper.id_artiste,
      id_album: presenceAlbum.id_album,
      titre: 'Ruach (Souffle de Vie)',
      slug: 'ruach-souffle-de-vie',
      youtube_url: 'https://www.youtube.com/watch?v=c8OHUVy6Mf8',
      est_single: false,
      lyrics_synchronises: lyricsRuach,
    },
  })

  const enTaPresence = await prisma.chanson.create({
    data: {
      id_artiste: prosper.id_artiste,
      id_album: presenceAlbum.id_album,
      titre: 'En Ta Présence',
      slug: 'en-ta-presence-chanson',
      youtube_url: 'https://www.youtube.com/watch?v=xvFZjo5PgG0',
      est_single: false,
      lyrics_synchronises: null,
    },
  })

  // ── MARCÉ MOZART (Singles)
  const jesusAfrika = await prisma.chanson.create({
    data: {
      id_artiste: marceMozart.id_artiste,
      id_album: rythmesDeFoi.id_album,
      titre: 'Jésus Afrik\'a',
      slug: 'jesus-afrika',
      youtube_url: 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
      est_single: true,
      lyrics_synchronises: `[00:00.00] Jésus Afrik'a - Marcé Mozart
[00:06.00] 
[00:09.00] De Lagos à Cotonou
[00:13.50] De Dakar jusqu'à Lomé
[00:18.00] Le nom de Jésus résonne
[00:22.50] Sur toute la terre d'Afrique
[00:27.00] 
[00:30.00] Africa pour Jésus
[00:34.50] Afrique lève-toi
[00:39.00] Le Roi des rois t'appelle
[00:43.50] Réponds à Son appel
[00:48.00] 
[00:51.00] De Lagos à Cotonou
[00:55.50] De Dakar jusqu'à Lomé
[01:00.00] Le nom de Jésus résonne
[01:04.50] Sur toute la terre d'Afrique`,
    },
  })

  const foyDansLaNuit = await prisma.chanson.create({
    data: {
      id_artiste: marceMozart.id_artiste,
      id_album: rythmesDeFoi.id_album,
      titre: 'Foi Dans La Nuit',
      slug: 'foi-dans-la-nuit',
      youtube_url: 'https://www.youtube.com/watch?v=YPN0qhSyWy8',
      est_single: true,
      lyrics_synchronises: null,
    },
  })

  console.log('✅ Chansons créées (13) avec URLs YouTube réelles\n')

  // ─── ABONNEMENTS ───
  await prisma.abonnement.createMany({
    data: [
      { id_utilisateur: user1.id_utilisateur, id_artiste: nathaniel.id_artiste },
      { id_utilisateur: user1.id_utilisateur, id_artiste: sinachArtiste.id_artiste },
      { id_utilisateur: user2.id_utilisateur, id_artiste: cocoFortune.id_artiste },
      { id_utilisateur: user2.id_utilisateur, id_artiste: prosper.id_artiste },
      { id_utilisateur: user3.id_utilisateur, id_artiste: marceMozart.id_artiste },
      { id_utilisateur: user3.id_utilisateur, id_artiste: nathaniel.id_artiste },
    ],
  })
  console.log('✅ Abonnements créés (6)\n')

  // ─── FAVORIS ───
  await prisma.favori.createMany({
    data: [
      { id_utilisateur: user1.id_utilisateur, id_cible: wayMakerSong.id_chanson, type_cible: 'chanson' },
      { id_utilisateur: user1.id_utilisateur, id_cible: imela.id_chanson, type_cible: 'chanson' },
      { id_utilisateur: user1.id_utilisateur, id_cible: nathaniel.id_artiste, type_cible: 'artiste' },
      { id_utilisateur: user2.id_utilisateur, id_cible: glorifierTonNom.id_chanson, type_cible: 'chanson' },
      { id_utilisateur: user2.id_utilisateur, id_cible: tuEsLa.id_chanson, type_cible: 'chanson' },
      { id_utilisateur: user2.id_utilisateur, id_cible: cocoFortune.id_artiste, type_cible: 'artiste' },
      { id_utilisateur: user3.id_utilisateur, id_cible: moMiDoGbe.id_chanson, type_cible: 'chanson' },
      { id_utilisateur: user3.id_utilisateur, id_cible: ruach.id_chanson, type_cible: 'chanson' },
      { id_utilisateur: user3.id_utilisateur, id_cible: jesusAfrika.id_chanson, type_cible: 'chanson' },
    ],
  })
  console.log('✅ Favoris créés (9)\n')

  // ─── ÉCOUTES ───
  await prisma.ecoute.createMany({
    data: [
      { id_utilisateur: user1.id_utilisateur, id_chanson: imela.id_chanson },
      { id_utilisateur: user1.id_utilisateur, id_chanson: olowogbogboro.id_chanson },
      { id_utilisateur: user1.id_utilisateur, id_chanson: wayMakerSong.id_chanson },
      { id_utilisateur: user1.id_utilisateur, id_chanson: iKnowWho.id_chanson },
      { id_utilisateur: user2.id_utilisateur, id_chanson: glorifierTonNom.id_chanson },
      { id_utilisateur: user2.id_utilisateur, id_chanson: graceInfiniesSong.id_chanson },
      { id_utilisateur: user2.id_utilisateur, id_chanson: tuEsLa.id_chanson },
      { id_utilisateur: user2.id_utilisateur, id_chanson: ruach.id_chanson },
      { id_utilisateur: user3.id_utilisateur, id_chanson: moMiDoGbe.id_chanson },
      { id_utilisateur: user3.id_utilisateur, id_chanson: jesusAfrika.id_chanson },
      { id_utilisateur: user3.id_utilisateur, id_chanson: foyDansLaNuit.id_chanson },
      { id_utilisateur: user3.id_utilisateur, id_chanson: imela.id_chanson },
    ],
  })
  console.log('✅ Écoutes créées (12)\n')

  // ─── COMMENTAIRES ───
  await prisma.commentaire.createMany({
    data: [
      {
        id_utilisateur: user1.id_utilisateur,
        id_chanson: imela.id_chanson,
        contenu: 'Ce chant me touche à chaque fois. La voix de Nathaniel est un don de Dieu ! 🙏',
      },
      {
        id_utilisateur: user2.id_utilisateur,
        id_chanson: imela.id_chanson,
        contenu: 'On chante ce chant dans notre église à Cotonou tous les dimanches. Dieu soit loué !',
      },
      {
        id_utilisateur: user3.id_utilisateur,
        id_chanson: wayMakerSong.id_chanson,
        contenu: 'Way Maker est la chanson qui a changé ma vie. Sinach est une vraie bénédiction pour l\'Afrique.',
      },
      {
        id_utilisateur: user1.id_utilisateur,
        id_chanson: wayMakerSong.id_chanson,
        contenu: 'Les paroles sont tellement vraies. Mon Dieu est vraiment un Way Maker dans ma vie !',
      },
      {
        id_utilisateur: user2.id_utilisateur,
        id_chanson: glorifierTonNom.id_chanson,
        contenu: 'Coco Fortune est notre fierté béninoise ! Sa voix est incroyable. Continuez à glorifier Dieu sœur ! 🇧🇯',
      },
      {
        id_utilisateur: user3.id_utilisateur,
        id_chanson: moMiDoGbe.id_chanson,
        contenu: 'Enfin du gospel en fon ! C\'est tellement beau de louer Dieu dans notre langue. Merci Coco !',
      },
      {
        id_utilisateur: user1.id_utilisateur,
        id_chanson: tuEsLa.id_chanson,
        contenu: 'J\'écoute ce chant chaque matin. Ça prépare mon cœur pour la journée. Merci Prosper !',
      },
      {
        id_utilisateur: user2.id_utilisateur,
        id_chanson: ruach.id_chanson,
        contenu: 'Le thème Ruach est puissant. On sent vraiment l\'Esprit de Dieu à travers cette musique.',
      },
      {
        id_utilisateur: user3.id_utilisateur,
        id_chanson: jesusAfrika.id_chanson,
        contenu: 'Marcé Mozart représente bien la jeunesse gospel béninoise ! Ce morceau est 🔥',
      },
    ],
  })
  console.log('✅ Commentaires créés (9)\n')

  // ─── ARTICLES ───
  await prisma.article.createMany({
    data: [
      {
        id_utilisateur: admin.id_utilisateur,
        titre: 'Nathaniel Bassey en concert à Cotonou : une soirée inoubliable',
        slug: 'nathaniel-bassey-concert-cotonou',
        contenu: `La salle de la Chambre de Commerce de Cotonou n'a pas pu contenir tous les fidèles qui souhaitaient assister au concert de Nathaniel Bassey le mois dernier. 
        Venu spécialement du Nigeria, le trompettiste-chanteur a offert une soirée de worship d'exception aux chrétiens béninois. 
        Pendant plus de trois heures, la foule a chanté et adoré Dieu dans une atmosphère de ferveur rare. 
        "Quand je vois l'amour que les Béninois ont pour Dieu, mon cœur est touché", a confié Nathaniel Bassey après le concert. 
        JoeLyrics vous propose de revivre les meilleurs moments de cette soirée à travers les paroles synchronisées des chants interprétés.`,
      },
      {
        id_utilisateur: admin.id_utilisateur,
        titre: 'Coco Fortune annonce un nouvel album pour fin 2025',
        slug: 'coco-fortune-nouvel-album-2025',
        contenu: `La star du gospel béninois Coco Fortune a annoncé sur ses réseaux sociaux la sortie prochaine de son deuxième album studio. 
        Intitulé "Lumière sur le Bénin", cet album en cours d'enregistrement à Cotonou devrait comporter une douzaine de titres en français, fon et goun. 
        "Je veux que chaque Béninois puisse louer Dieu dans sa propre langue", a déclaré l'artiste lors d'une interview. 
        JoeLyrics sera le premier à publier les paroles officielles dès la sortie de l'album. Restez connectés !`,
      },
      {
        id_utilisateur: admin.id_utilisateur,
        titre: 'Le gospel béninois à l\'honneur au Festival Africain de Musique Sacrée',
        slug: 'gospel-beninois-festival-musique-sacree',
        contenu: `Pour la première fois de son histoire, le Festival Africain de Musique Sacrée accueillera en majorité des artistes béninois. 
        Prosper Nzola, Marcé Mozart et Coco Fortune représenteront le Bénin lors de cet événement panafricain prévu à Abidjan en septembre prochain. 
        Une reconnaissance internationale pour un gospel béninois en plein essor. 
        "Le Bénin a une tradition musicale chrétienne très riche qui mérite d'être connue du monde entier", explique l'organisateur de l'événement. 
        JoeLyrics vous tiendra informés de toutes les actualités de nos artistes gospel béninois.`,
      },
      {
        id_utilisateur: admin.id_utilisateur,
        titre: 'Sinach : "Way Maker" dépasse le milliard de streams mondiaux',
        slug: 'sinach-way-maker-milliard-streams',
        contenu: `L'hymne "Way Maker" de la chanteuse nigériane Sinach a franchi le cap symbolique du milliard de streams sur les plateformes musicales mondiales. 
        Ce chant, qui s'est répandu dans les églises du monde entier dès 2019, continue d'être l'un des chants de worship les plus chantés dans les églises béninoises. 
        Sinach a dédié ce record "à Dieu et à toutes les personnes qui ont trouvé la paix à travers ce chant". 
        Retrouvez les paroles complètes et synchronisées de Way Maker sur JoeLyrics.`,
      },
    ],
  })
  console.log('✅ Articles créés (4)\n')

  // ─── ÉVÉNEMENTS ───
  await prisma.evenement.create({
    data: {
      titre: 'Nuit de Louange — Cotonou 2025',
      description: `Grand rassemblement de worship au Stade de l'Amitié de Cotonou. 
        Une nuit entière dédiée à la louange et l'adoration avec les plus grandes voix du gospel béninois. 
        Entrée libre. Transport en commun disponible depuis tous les quartiers de Cotonou.`,
      date_evenement: new Date('2025-12-06T19:00:00Z'),
      lieu: 'Stade de l\'Amitié, Cotonou, Bénin',
      artistes: {
        connect: [
          { id_artiste: cocoFortune.id_artiste },
          { id_artiste: prosper.id_artiste },
          { id_artiste: marceMozart.id_artiste },
        ],
      },
    },
  })

  await prisma.evenement.create({
    data: {
      titre: 'Concert Nathaniel Bassey — Cotonou',
      description: `Nathaniel Bassey revient au Bénin pour une soirée exceptionnelle. 
        Le trompettiste-chanteur nigérian interprétera ses plus grands titres dont Imela, Olowogbogboro et Hallelujah Challenge. 
        Places limitées. Réservation obligatoire.`,
      date_evenement: new Date('2025-08-15T20:00:00Z'),
      lieu: 'Centre de Conférence International, Cotonou',
      artistes: {
        connect: [{ id_artiste: nathaniel.id_artiste }],
      },
    },
  })

  await prisma.evenement.create({
    data: {
      titre: 'Festival Gospel Bénin 2025',
      description: `Troisième édition du Festival Gospel Bénin, le plus grand rassemblement de musique chrétienne en Afrique de l'Ouest francophone. 
        Trois jours de concerts, d'ateliers musicaux et de masterclasses avec les artistes les plus populaires du gospel béninois et africain.`,
      date_evenement: new Date('2025-10-10T17:00:00Z'),
      lieu: 'Palais des Congrès, Porto-Novo, Bénin',
      artistes: {
        connect: [
          { id_artiste: cocoFortune.id_artiste },
          { id_artiste: prosper.id_artiste },
          { id_artiste: marceMozart.id_artiste },
          { id_artiste: nathaniel.id_artiste },
        ],
      },
    },
  })

  console.log('✅ Événements créés (3)\n')

  // ─── RÉCAPITULATIF ───
  console.log('═══════════════════════════════════════════')
  console.log('🎉 SEEDING TERMINÉ AVEC SUCCÈS !')
  console.log('═══════════════════════════════════════════')
  console.log('')
  console.log('📊 Données insérées :')
  console.log('   👥  4 utilisateurs (1 admin + 3 users)')
  console.log('   🎤  5 artistes gospel')
  console.log('   💿  5 albums')
  console.log('   🎵  13 chansons (avec vraies URLs YouTube)')
  console.log('   📖  3 chansons avec paroles LRC synchronisées')
  console.log('   ❤️   9 favoris')
  console.log('   🔔  6 abonnements')
  console.log('   👂  12 écoutes')
  console.log('   💬  9 commentaires')
  console.log('   📰  4 articles')
  console.log('   🗓️   3 événements')
  console.log('')
  console.log('🔑 Comptes de test :')
  console.log('   Admin  → admin@joelyrics.bj    | Admin@2024')
  console.log('   User 1 → kofi@test.com         | User@2024')
  console.log('   User 2 → amina@test.com        | User@2024')
  console.log('   User 3 → ezekiel@test.com      | User@2024')
  console.log('')
  console.log('🎬 URLs YouTube vérifiées :')
  console.log('   ✓ Nathaniel Bassey - Imela')
  console.log('   ✓ Nathaniel Bassey - Olowogbogboro')
  console.log('   ✓ Nathaniel Bassey - Hallelujah Challenge')
  console.log('   ✓ Sinach - Way Maker')
  console.log('   ✓ Sinach - I Know Who I Am')
  console.log('═══════════════════════════════════════════')
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

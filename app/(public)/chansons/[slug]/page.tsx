import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ChansonDetailClient from './ChansonDetailClient'

// Fonction pour récupérer les données de la chanson côté serveur
async function getChanson(slug: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/chansons/${slug}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return null
    }
    
    const data = await response.json()
    return data.data
  } catch (error) {
    console.error('Erreur lors de la récupération de la chanson:', error)
    return null
  }
}

// Génération des métadonnées SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const chanson = await getChanson(slug)

  if (!chanson) {
    return {
      title: 'Chanson non trouvée | JoeLyrics',
      description: 'Cette chanson n\'existe pas ou a été supprimée.'
    }
  }

  const title = `${chanson.titre} - ${chanson.artiste.nom} | Paroles | JoeLyrics`
  const description = chanson.album
    ? `Paroles de "${chanson.titre}" par ${chanson.artiste.nom}, extrait de l'album "${chanson.album.titre}" (${chanson.album.annee_sortie}). Découvrez les paroles synchronisées sur JoeLyrics.`
    : `Paroles de "${chanson.titre}" par ${chanson.artiste.nom}. Découvrez les paroles synchronisées sur JoeLyrics.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'music.song',
      images: chanson.album?.couverture ? [chanson.album.couverture] : [],
      siteName: 'JoeLyrics'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: chanson.album?.couverture ? [chanson.album.couverture] : []
    },
    keywords: [
      chanson.titre,
      chanson.artiste.nom,
      'paroles',
      'lyrics',
      'musique',
      chanson.album?.titre || '',
      'JoeLyrics'
    ].filter(Boolean)
  }
}

export default async function ChansonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const chanson = await getChanson(slug)

  if (!chanson) {
    notFound()
  }

  return <ChansonDetailClient initialChanson={chanson} slug={slug} />
}

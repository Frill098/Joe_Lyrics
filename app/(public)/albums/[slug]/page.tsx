import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AlbumDetailClient from './AlbumDetailClient'

// Fonction pour récupérer les données de l'album côté serveur
async function getAlbum(slug: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/albums/${slug}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return null
    }
    
    const data = await response.json()
    return data.data
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'album:', error)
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
  const album = await getAlbum(slug)

  if (!album) {
    return {
      title: 'Album non trouvé | JoeLyrics',
      description: 'Cet album n\'existe pas ou a été supprimé.'
    }
  }

  const title = `${album.titre} - ${album.artiste.nom} (${album.annee_sortie}) | Album | JoeLyrics`
  const description = album.description
    ? `${album.description.substring(0, 155)}...`
    : `Découvrez l'album "${album.titre}" de ${album.artiste.nom} (${album.annee_sortie}). ${album._count.chansons} chansons avec paroles synchronisées sur JoeLyrics.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'music.album',
      images: album.couverture ? [album.couverture] : [],
      siteName: 'JoeLyrics'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: album.couverture ? [album.couverture] : []
    },
    keywords: [
      album.titre,
      album.artiste.nom,
      'album',
      album.annee_sortie.toString(),
      'paroles',
      'musique',
      'JoeLyrics'
    ]
  }
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const album = await getAlbum(slug)

  if (!album) {
    notFound()
  }

  return <AlbumDetailClient initialAlbum={album} slug={params.slug} />
}

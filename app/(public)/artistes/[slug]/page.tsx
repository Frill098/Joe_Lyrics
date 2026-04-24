import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ArtisteDetailClient from './ArtisteDetailClient'

// Fonction pour récupérer les données de l'artiste côté serveur
async function getArtiste(slug: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/artistes/${slug}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return null
    }
    
    const data = await response.json()
    return data.data
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'artiste:', error)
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
  const artiste = await getArtiste(slug)

  if (!artiste) {
    return {
      title: 'Artiste non trouvé | JoeLyrics',
      description: 'Cet artiste n\'existe pas ou a été supprimé.'
    }
  }

  const title = `${artiste.nom} | Artiste | JoeLyrics`
  const description = artiste.biographie
    ? `${artiste.biographie.substring(0, 155)}...`
    : `Découvrez ${artiste.nom} sur JoeLyrics. ${artiste._count.albums} albums, ${artiste._count.chansons} chansons avec paroles synchronisées.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      images: artiste.photo ? [artiste.photo] : [],
      siteName: 'JoeLyrics'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: artiste.photo ? [artiste.photo] : []
    },
    keywords: [
      artiste.nom,
      'artiste',
      'musique',
      'paroles',
      'albums',
      'chansons',
      'JoeLyrics'
    ]
  }
}

export default async function ArtisteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const artiste = await getArtiste(slug)

  if (!artiste) {
    notFound()
  }

  return <ArtisteDetailClient initialArtiste={artiste} slug={params.slug} />
}

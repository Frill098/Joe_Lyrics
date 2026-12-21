import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AlbumDetailClient from './AlbumDetailClient'
import { getAlbumBySlug } from '@/lib/data/catalogue'

export const dynamic = 'force-dynamic'


// Génération des métadonnées SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const album = await getAlbumBySlug(slug)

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
  const album = await getAlbumBySlug(slug)

  if (!album) {
    notFound()
  }

  return <AlbumDetailClient initialAlbum={album} slug={slug} />
}

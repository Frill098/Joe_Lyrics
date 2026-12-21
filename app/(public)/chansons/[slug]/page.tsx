import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ChansonDetailClient from './ChansonDetailClient'
import { getChansonBySlug } from '@/lib/data/catalogue'

export const dynamic = 'force-dynamic'


// Génération des métadonnées SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const chanson = await getChansonBySlug(slug)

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
  const chanson = await getChansonBySlug(slug)

  if (!chanson) {
    notFound()
  }

  return <ChansonDetailClient initialChanson={chanson} slug={slug} />
}

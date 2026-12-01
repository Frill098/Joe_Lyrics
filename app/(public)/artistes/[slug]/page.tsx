import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ArtisteDetailClient from './ArtisteDetailClient'
import { getArtisteBySlug } from '@/lib/data/catalogue'

export const dynamic = 'force-dynamic'


// Génération des métadonnées SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const artiste = await getArtisteBySlug(slug)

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
  const artiste = await getArtisteBySlug(slug)

  if (!artiste) {
    notFound()
  }

  return <ArtisteDetailClient initialArtiste={artiste} slug={slug} />
}

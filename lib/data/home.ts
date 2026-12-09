import 'server-only'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'

const HOME_SONGS_LIMIT = 10
const HOME_ARTISTS_LIMIT = 10
const HOME_ALBUMS_LIMIT = 10

/** Étiquette du cache des données du catalogue (vidée à chaque modification admin) */
export const CATALOGUE_CACHE_TAG = 'catalogue'
/** Durée de vie maximale des données de l'accueil en cache */
export const HOME_REVALIDATE_SECONDS = 60

/** Chanson telle qu'affichée dans les listes (artiste garanti par la requête) */
export interface ChansonListItem {
  id_chanson: number
  slug: string
  titre: string
  duree: string | null
  image_url: string | null
  youtube_url: string | null
  artiste: { nom: string; slug: string }
  album: { titre: string; couverture: string | null } | null
}

export interface AlbumListItem {
  id_album: number
  slug: string
  titre: string
  couverture: string | null
  annee_sortie: number
  artiste: { nom: string; slug: string }
}

export interface ArtisteListItem {
  id_artiste: number
  slug: string
  nom: string
  photo: string | null
  biographie: string | null
}

export interface HomeData {
  chansons: ChansonListItem[]
  artistes: ArtisteListItem[]
  albums: AlbumListItem[]
  totaux: { chansons: number; artistes: number; albums: number }
}

export const chansonListSelect = {
  id_chanson: true,
  slug: true,
  titre: true,
  duree: true,
  image_url: true,
  youtube_url: true,
  artiste: { select: { nom: true, slug: true } },
  album: { select: { titre: true, couverture: true } },
} as const

/**
 * Données de la page d'accueil, lues directement en base.
 * « Populaires » = triées par nombre réel d'écoutes.
 */
export async function getHomeData(): Promise<HomeData> {
  const [chansons, artistes, albums, nbChansons, nbArtistes, nbAlbums] = await Promise.all([
    prisma.chanson.findMany({
      select: chansonListSelect,
      orderBy: [{ ecoutes: { _count: 'desc' } }, { id_chanson: 'desc' }],
      take: HOME_SONGS_LIMIT,
    }),
    prisma.artiste.findMany({
      select: { id_artiste: true, slug: true, nom: true, photo: true, biographie: true },
      orderBy: [{ abonnements: { _count: 'desc' } }, { nom: 'asc' }],
      take: HOME_ARTISTS_LIMIT,
    }),
    prisma.album.findMany({
      select: {
        id_album: true,
        slug: true,
        titre: true,
        couverture: true,
        annee_sortie: true,
        artiste: { select: { nom: true, slug: true } },
      },
      orderBy: [{ annee_sortie: 'desc' }, { id_album: 'desc' }],
      take: HOME_ALBUMS_LIMIT,
    }),
    prisma.chanson.count(),
    prisma.artiste.count(),
    prisma.album.count(),
  ])

  return {
    chansons,
    artistes,
    albums,
    totaux: { chansons: nbChansons, artistes: nbArtistes, albums: nbAlbums },
  }
}

/**
 * Données de l'accueil en cache (au plus une lecture en base par minute).
 * Une erreur n'est jamais mise en cache : la requête suivante réessaie.
 * Vidé immédiatement par invalidatesCatalogue() après une modification admin.
 */
export const getCachedHomeData = unstable_cache(getHomeData, ['home-data'], {
  revalidate: HOME_REVALIDATE_SECONDS,
  tags: [CATALOGUE_CACHE_TAG],
})

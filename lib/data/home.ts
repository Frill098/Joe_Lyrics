import 'server-only'
import { unstable_cache } from 'next/cache'
import type { Moment } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { MOMENTS } from '@/lib/moments'
import { chansonListSelect, type ChansonListItem } from '@/lib/data/chanson-list'
import { getChantDuJour, type ChantDuJour } from '@/lib/data/chant-du-jour'

export { chansonListSelect }
export type { ChansonListItem, ChantDuJour }

const HOME_SONGS_LIMIT = 10
const HOME_ARTISTS_LIMIT = 10
const HOME_ALBUMS_LIMIT = 10

/** Étiquette du cache des données du catalogue (vidée à chaque modification admin) */
export const CATALOGUE_CACHE_TAG = 'catalogue'
/** Durée de vie maximale des données de l'accueil en cache */
export const HOME_REVALIDATE_SECONDS = 60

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

export interface MomentCount {
  value: Moment
  count: number
}

export interface HomeData {
  chantDuJour: ChantDuJour | null
  /** Chansons réellement écoutées, de la plus écoutée à la moins écoutée (vide si aucune écoute) */
  tendances: ChansonListItem[]
  /** Derniers ajouts au catalogue */
  nouveautes: ChansonListItem[]
  /** Moments ayant au moins un chant, dans l'ordre d'affichage */
  moments: MomentCount[]
  artistes: ArtisteListItem[]
  albums: AlbumListItem[]
  totaux: { chansons: number; artistes: number; albums: number }
}

/** Données de la page d'accueil, lues directement en base */
export async function getHomeData(): Promise<HomeData> {
  const [chantDuJour, tendances, nouveautes, momentCounts, artistes, albums, nbChansons, nbArtistes, nbAlbums] =
    await Promise.all([
      getChantDuJour(),
      prisma.chanson.findMany({
        where: { ecoutes: { some: {} } },
        select: chansonListSelect,
        orderBy: [{ ecoutes: { _count: 'desc' } }, { id_chanson: 'desc' }],
        take: HOME_SONGS_LIMIT,
      }),
      prisma.chanson.findMany({
        select: chansonListSelect,
        orderBy: { id_chanson: 'desc' },
        take: HOME_SONGS_LIMIT,
      }),
      Promise.all(MOMENTS.map(({ value }) => prisma.chanson.count({ where: { moments: { has: value } } }))),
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
    chantDuJour,
    tendances,
    nouveautes,
    moments: MOMENTS.map(({ value }, i) => ({ value, count: momentCounts[i] })).filter(m => m.count > 0),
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

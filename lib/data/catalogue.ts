import 'server-only'
import { cache } from 'react'
import { prisma } from '@/lib/prisma'
import type { LiensSociaux } from '@/types'

/**
 * Lectures du catalogue pour les pages détail (Server Components).
 * Lues directement en base — plus d'appel HTTP vers la propre API du site
 * (qui dépendait d'une URL de base absente en production).
 * `cache()` partage la requête entre generateMetadata et la page.
 */

export const getChansonBySlug = cache(async (slug: string) =>
  prisma.chanson.findUnique({
    where: { slug },
    include: {
      artiste: true,
      album: true,
      _count: { select: { ecoutes: true } },
    },
  })
)

export const getAlbumBySlug = cache(async (slug: string) =>
  prisma.album.findUnique({
    where: { slug },
    include: {
      artiste: true,
      chansons: { orderBy: { titre: 'asc' } },
      _count: { select: { chansons: true } },
    },
  })
)

/** Ne garde que les liens sociaux de type texte (le champ JSON peut contenir n'importe quoi) */
function toLiensSociaux(value: unknown): LiensSociaux | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const entries = Object.entries(value).filter(([, v]) => typeof v === 'string' && v.trim() !== '')
  return entries.length ? (Object.fromEntries(entries) as LiensSociaux) : null
}

export const getArtisteBySlug = cache(async (slug: string) => {
  const artiste = await prisma.artiste.findUnique({
    where: { slug },
    include: {
      albums: {
        include: { _count: { select: { chansons: true } } },
        orderBy: { annee_sortie: 'desc' },
      },
      chansons: {
        include: { album: true },
        orderBy: { titre: 'asc' },
      },
      _count: { select: { abonnements: true, evenements: true, albums: true, chansons: true } },
    },
  })
  return artiste ? { ...artiste, liens_sociaux: toLiensSociaux(artiste.liens_sociaux) } : null
})

export const getArticleBySlug = cache(async (slug: string) =>
  prisma.article.findUnique({
    where: { slug },
    include: { utilisateur: { select: { id_utilisateur: true, nom: true } } },
  })
)

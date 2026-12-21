import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { checkRateLimit, getClientIp, tooManyRequests, RATE_LIMITS } from '@/lib/rate-limit'

export async function GET(request: NextRequest) {
  const limit = await checkRateLimit(RATE_LIMITS.search, getClientIp(request.headers))
  if (!limit.allowed) return tooManyRequests(limit.retryAfterSeconds)

  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const type = searchParams.get('type') // 'chanson' | 'album' | 'artiste' | null (all)
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '10')))
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    const offset = (page - 1) * limit

    if (!query || query.trim().length < 2) {
      return apiError('La recherche doit contenir au moins 2 caractères', 400)
    }

    const searchTerm = query.trim()
    const isoMode = 'insensitive' as const

    const fetchChansons = (!type || type === 'chanson')
    const fetchAlbums = (!type || type === 'album')
    const fetchArtistes = (!type || type === 'artiste')

    const [chansonsRes, albumsRes, artistesRes] = await Promise.all([
      fetchChansons
        ? Promise.all([
            prisma.chanson.findMany({
              where: { OR: [
                { titre: { contains: searchTerm, mode: isoMode } },
                { artiste: { nom: { contains: searchTerm, mode: isoMode } } }
              ]},
              take: limit, skip: type ? offset : 0,
              select: {
                id_chanson: true, slug: true, titre: true,
                artiste: { select: { nom: true } },
                album: { select: { couverture: true } },
                youtube_url: true
              },
              orderBy: { titre: 'asc' }
            }),
            type ? prisma.chanson.count({ where: { OR: [
              { titre: { contains: searchTerm, mode: isoMode } },
              { artiste: { nom: { contains: searchTerm, mode: isoMode } } }
            ]}}) : Promise.resolve(0)
          ])
        : [[], 0],

      fetchAlbums
        ? Promise.all([
            prisma.album.findMany({
              where: { OR: [
                { titre: { contains: searchTerm, mode: isoMode } },
                { artiste: { nom: { contains: searchTerm, mode: isoMode } } }
              ]},
              take: limit, skip: type ? offset : 0,
              select: {
                id_album: true, slug: true, titre: true, couverture: true,
                artiste: { select: { nom: true } }
              },
              orderBy: { titre: 'asc' }
            }),
            type ? prisma.album.count({ where: { OR: [
              { titre: { contains: searchTerm, mode: isoMode } },
              { artiste: { nom: { contains: searchTerm, mode: isoMode } } }
            ]}}) : Promise.resolve(0)
          ])
        : [[], 0],

      fetchArtistes
        ? Promise.all([
            prisma.artiste.findMany({
              where: { nom: { contains: searchTerm, mode: isoMode } },
              take: limit, skip: type ? offset : 0,
              select: { id_artiste: true, slug: true, nom: true, photo: true },
              orderBy: { nom: 'asc' }
            }),
            type ? prisma.artiste.count({ where: { nom: { contains: searchTerm, mode: isoMode } }}) : Promise.resolve(0)
          ])
        : [[], 0]
    ])

    const [chansons, totalChansons] = chansonsRes as [any[], number]
    const [albums, totalAlbums] = albumsRes as [any[], number]
    const [artistes, totalArtistes] = artistesRes as [any[], number]

    const results = {
      chansons: chansons.map(c => ({
        type: 'chanson' as const, id: c.id_chanson, slug: c.slug,
        titre: c.titre, subtitle: c.artiste.nom, image: c.album?.couverture,
        youtube_url: c.youtube_url
      })),
      albums: albums.map(a => ({
        type: 'album' as const, id: a.id_album, slug: a.slug,
        titre: a.titre, subtitle: a.artiste.nom, image: a.couverture
      })),
      artistes: artistes.map(a => ({
        type: 'artiste' as const, id: a.id_artiste, slug: a.slug,
        titre: a.nom, subtitle: '', image: a.photo
      })),
      // Format plat rétrocompatible
      all: [
        ...chansons.map(c => ({ type: 'chanson' as const, id: c.id_chanson, slug: c.slug, titre: c.titre, subtitle: c.artiste.nom, image: c.album?.couverture })),
        ...albums.map(a => ({ type: 'album' as const, id: a.id_album, slug: a.slug, titre: a.titre, subtitle: a.artiste.nom, image: a.couverture })),
        ...artistes.map(a => ({ type: 'artiste' as const, id: a.id_artiste, slug: a.slug, titre: a.nom, subtitle: '', image: a.photo }))
      ],
      pagination: type ? {
        total: totalChansons + totalAlbums + totalArtistes,
        page, limit,
        totalPages: Math.ceil((totalChansons + totalAlbums + totalArtistes) / limit)
      } : null
    }

    return apiSuccess(results, 'Résultats de recherche')
  } catch (error) {
    console.error('Erreur recherche:', error)
    return apiError('Erreur lors de la recherche', 500)
  }
}

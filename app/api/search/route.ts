import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')

    if (!query || query.trim().length < 2) {
      return apiError('La recherche doit contenir au moins 2 caractères', 400)
    }

    const searchTerm = query.trim()

    // Recherche parallèle dans toutes les tables
    const [chansons, albums, artistes] = await Promise.all([
      // Recherche chansons
      prisma.chanson.findMany({
        where: {
          titre: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        take: 5,
        select: {
          id_chanson: true,
          slug: true,
          titre: true,
          artiste: {
            select: {
              nom: true
            }
          },
          album: {
            select: {
              couverture: true
            }
          }
        }
      }),

      // Recherche albums
      prisma.album.findMany({
        where: {
          titre: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        take: 5,
        select: {
          id_album: true,
          slug: true,
          titre: true,
          couverture: true,
          artiste: {
            select: {
              nom: true
            }
          }
        }
      }),

      // Recherche artistes
      prisma.artiste.findMany({
        where: {
          nom: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        take: 5,
        select: {
          id_artiste: true,
          slug: true,
          nom: true,
          photo: true
        }
      })
    ])

    // Formater les résultats
    const results = [
      ...chansons.map(c => ({
        type: 'chanson' as const,
        id: c.id_chanson,
        slug: c.slug,
        titre: c.titre,
        subtitle: c.artiste.nom,
        image: c.album?.couverture
      })),
      ...albums.map(a => ({
        type: 'album' as const,
        id: a.id_album,
        slug: a.slug,
        titre: a.titre,
        subtitle: a.artiste.nom,
        image: a.couverture
      })),
      ...artistes.map(a => ({
        type: 'artiste' as const,
        id: a.id_artiste,
        slug: a.slug,
        nom: a.nom,
        titre: a.nom,
        image: a.photo
      }))
    ]

    return apiSuccess(results, 'Résultats de recherche')
  } catch (error) {
    console.error('Erreur recherche:', error)
    return apiError('Erreur lors de la recherche', 500)
  }
}

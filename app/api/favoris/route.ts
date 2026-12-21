import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { apiSuccess, apiError } from '@/lib/api-response'

const typeCibleSchema = z.enum(['chanson', 'artiste', 'album'])

const favoriInputSchema = z.object({
  type_favori: typeCibleSchema,
  id_element: z.coerce.number().int().positive(),
})

/**
 * Lit { type_favori, id_element } depuis le corps JSON OU les paramètres d'URL
 * (un DELETE avec query string est le cas le plus courant côté client).
 */
async function readFavoriInput(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const fromQuery = {
    type_favori: searchParams.get('type_favori') ?? searchParams.get('type_cible') ?? searchParams.get('type'),
    id_element: searchParams.get('id_element') ?? searchParams.get('id_cible'),
  }

  let fromBody: unknown = null
  const contentType = request.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    fromBody = await request.json().catch(() => null)
  }

  return favoriInputSchema.safeParse(fromBody ?? fromQuery)
}

// GET /api/favoris - Favoris de l'utilisateur connecté, enrichis (AUTH REQUIRED)
export const GET = withAuth(async (request: NextRequest, _context, session) => {
  try {
    const { searchParams } = new URL(request.url)
    const typeParam = searchParams.get('type_cible') ?? searchParams.get('type')
    const typeCible = typeParam ? typeCibleSchema.safeParse(typeParam) : null
    if (typeCible && !typeCible.success) {
      return apiError('Type de favori invalide', 400)
    }
    const idCibleParam = searchParams.get('id_cible')

    const favoris = await prisma.favori.findMany({
      where: {
        id_utilisateur: session.userId,
        ...(typeCible?.success ? { type_cible: typeCible.data } : {}),
        ...(idCibleParam && /^\d+$/.test(idCibleParam) ? { id_cible: Number(idCibleParam) } : {}),
      },
      orderBy: { date_ajout: 'desc' },
      take: 500,
    })

    // Une requête par type (pas de N+1)
    const idsOf = (type: 'chanson' | 'artiste' | 'album') =>
      favoris.filter(f => f.type_cible === type).map(f => f.id_cible)

    const [chansons, artistes, albums] = await Promise.all([
      prisma.chanson.findMany({
        where: { id_chanson: { in: idsOf('chanson') } },
        select: {
          id_chanson: true, titre: true, slug: true, image_url: true, youtube_url: true, duree: true,
          artiste: { select: { nom: true, slug: true } },
          album: { select: { titre: true, couverture: true } },
        },
      }),
      prisma.artiste.findMany({
        where: { id_artiste: { in: idsOf('artiste') } },
        select: { id_artiste: true, nom: true, slug: true, photo: true, biographie: true },
      }),
      prisma.album.findMany({
        where: { id_album: { in: idsOf('album') } },
        select: {
          id_album: true, titre: true, slug: true, couverture: true, annee_sortie: true,
          artiste: { select: { nom: true, slug: true } },
        },
      }),
    ])

    const chansonById = new Map(chansons.map(c => [c.id_chanson, c]))
    const artisteById = new Map(artistes.map(a => [a.id_artiste, a]))
    const albumById = new Map(albums.map(a => [a.id_album, a]))

    // Les favoris dont la cible a été supprimée sont ignorés
    const enrichis = favoris
      .map(favori => ({
        ...favori,
        id_element: favori.id_cible,
        chanson: favori.type_cible === 'chanson' ? chansonById.get(favori.id_cible) ?? null : null,
        artiste: favori.type_cible === 'artiste' ? artisteById.get(favori.id_cible) ?? null : null,
        album: favori.type_cible === 'album' ? albumById.get(favori.id_cible) ?? null : null,
      }))
      .filter(f => f.chanson || f.artiste || f.album)

    return apiSuccess(enrichis)
  } catch (error) {
    console.error('Erreur GET /api/favoris:', error)
    return apiError('Erreur lors de la récupération des favoris', 500)
  }
})

// POST /api/favoris - Ajouter un favori (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest, _context, session) => {
  const input = await readFavoriInput(request)
  if (!input.success) {
    return apiError('type_favori (chanson, artiste ou album) et id_element sont requis', 400)
  }

  const { type_favori: type_cible, id_element: id_cible } = input.data

  try {
    const existant = await prisma.favori.findFirst({
      where: { id_utilisateur: session.userId, id_cible, type_cible },
      select: { id_favori: true },
    })
    if (existant) {
      return apiError('Ce favori existe déjà', 409)
    }

    const favori = await prisma.favori.create({
      data: { id_utilisateur: session.userId, id_cible, type_cible },
    })

    return apiSuccess(favori, 'Ajouté aux favoris', 201)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return apiError('Ce favori existe déjà', 409)
    }
    console.error('Erreur POST /api/favoris:', error)
    return apiError('Erreur lors de l\'ajout du favori', 500)
  }
})

// DELETE /api/favoris?type_favori=chanson&id_element=12 (AUTH REQUIRED)
export const DELETE = withAuth(async (request: NextRequest, _context, session) => {
  const input = await readFavoriInput(request)
  if (!input.success) {
    return apiError('type_favori (chanson, artiste ou album) et id_element sont requis', 400)
  }

  const { type_favori: type_cible, id_element: id_cible } = input.data

  try {
    const result = await prisma.favori.deleteMany({
      where: { id_utilisateur: session.userId, id_cible, type_cible },
    })

    if (result.count === 0) {
      return apiError('Favori non trouvé', 404)
    }

    return apiSuccess({ supprime: result.count }, 'Retiré des favoris')
  } catch (error) {
    console.error('Erreur DELETE /api/favoris:', error)
    return apiError('Erreur lors de la suppression du favori', 500)
  }
})

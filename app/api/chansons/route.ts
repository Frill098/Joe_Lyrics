import { NextRequest, after } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { chansonSchema, chansonQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { notifyNewSong } from '@/lib/notifications'
import { logModificationDansTransaction } from '@/lib/audit-log'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'

// GET /api/chansons - Liste paginée des chansons (PUBLIC)
// ?page=&limit=(≤100)&search=&sort=recent|titre|populaire&singles=true&artiste_id=&album_id=
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const validation = validateSearchParams(searchParams, chansonQuerySchema)
    if (validation.success === false) return validation.response

    const { limit = 20, page = 1, artiste_id, album_id, search, singles, sort = 'titre' } = validation.data
    const offset = (page - 1) * limit

    const where: Prisma.ChansonWhereInput = {
      ...(artiste_id ? { id_artiste: artiste_id } : {}),
      ...(album_id ? { id_album: album_id } : {}),
      ...(singles === 'true' ? { est_single: true } : {}),
      ...(search
        ? {
            OR: [
              { titre: { contains: search, mode: 'insensitive' } },
              { artiste: { nom: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    }

    const orderBy: Prisma.ChansonOrderByWithRelationInput[] =
      sort === 'recent' ? [{ id_chanson: 'desc' }]
        : sort === 'populaire' ? [{ ecoutes: { _count: 'desc' } }, { titre: 'asc' }]
          : [{ titre: 'asc' }]

    const [chansons, total] = await Promise.all([
      prisma.chanson.findMany({
        where,
        // Pas de texte des paroles dans les listes (réponses légères)
        select: {
          id_chanson: true,
          id_artiste: true,
          id_album: true,
          titre: true,
          slug: true,
          youtube_url: true,
          image_url: true,
          duree: true,
          est_single: true,
          // Indispensable au formulaire admin : sans lui, une modification effacerait les moments
          moments: true,
          artiste: { select: { id_artiste: true, nom: true, slug: true, photo: true } },
          album: { select: { id_album: true, titre: true, slug: true, couverture: true, annee_sortie: true } },
          _count: { select: { commentaires: true, ecoutes: true } },
        },
        take: limit,
        skip: offset,
        orderBy,
      }),
      prisma.chanson.count({ where }),
    ])

    // Indicateur « paroles disponibles » sans transférer le texte
    const avecParoles = new Set(
      (await prisma.chanson.findMany({
        where: { id_chanson: { in: chansons.map(c => c.id_chanson) }, lyrics_synchronises: { not: null } },
        select: { id_chanson: true },
      })).map(c => c.id_chanson)
    )

    return apiSuccess({
      chansons: chansons.map(c => ({ ...c, avec_paroles: avecParoles.has(c.id_chanson) })),
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    })
  } catch (error) {
    console.error('Erreur GET /api/chansons:', error)
    return apiError('Erreur lors de la récupération des chansons', 500)
  }
}

// POST /api/chansons - Créer une nouvelle chanson (ADMIN ONLY)
export const POST = invalidatesCatalogue(withAdmin(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    
    // Validation avec Zod
    const validation = await validateRequestBody(request, chansonSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_artiste, id_album, titre, slug, youtube_url, image_url, lyrics_synchronises, est_single, moments } = validation.data

    // DB-12 : création et journal d'audit atomiques — une panne entre les deux laisserait
    // une chanson sans trace d'audit.
    const chanson = await prisma.$transaction(async tx => {
      const creee = await tx.chanson.create({
        data: {
          id_artiste,
          id_album: id_album || null,
          titre,
          slug,
          youtube_url,
          image_url,
          lyrics_synchronises,
          est_single,
          moments
        },
        include: {
          artiste: true,
          album: true
        }
      })

      if (session?.user?.id) {
        await logModificationDansTransaction(tx, {
          userId: parseInt(session.user.id),
          action: 'CREATE',
          entite: 'chanson',
          idEntite: creee.id_chanson,
          nomEntite: creee.titre,
          details: {
            artiste: creee.artiste.nom,
            album: creee.album?.titre,
            est_single: creee.est_single,
            youtube_url: creee.youtube_url
          }
        })
      }

      return creee
    })

    // DB-12 : notifier les abonnés après la réponse — l'admin n'attend plus l'envoi,
    // et un échec de notification ne fait pas échouer la création.
    const notifier = async () => {
      try {
        await notifyNewSong({
          artisteId: chanson.id_artiste,
          artisteNom: chanson.artiste.nom,
          chansonTitre: chanson.titre,
          chansonSlug: chanson.slug
        })
      } catch (error) {
        console.error('Notification des abonnés impossible (chanson créée) :', error)
      }
    }

    // La chanson est créée : planifier la notification ne doit jamais annuler la réponse.
    // `after` lève hors contexte de requête (tests, appel direct) — on notifie alors sur place.
    try {
      after(notifier)
    } catch {
      await notifier()
    }

    return apiSuccess(chanson, 'Chanson créée avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/chansons:', error)
    
    if (error.code === 'P2002') {
      return apiError('Une chanson avec ce slug existe déjà', 409)
    }

    if (error.code === 'P2003') {
      return apiError('L\'artiste ou l\'album spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de la création de la chanson', 500)
  }
}))

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { albumSchema, albumQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { notifyNewAlbum } from '@/lib/notifications'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'
import { DEFAULT_PAGE_SIZE, paginationMeta } from '@/lib/pagination'
import { coverColorUpdate } from '@/lib/cover-color'

// GET /api/albums - Liste tous les albums (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, albumQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit, page, artiste_id, search } = validation.data

    const where: any = {}
    
    if (artiste_id) {
      where.id_artiste = artiste_id
    }
    
    if (search) {
      where.OR = [
        { titre: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } }
      ]
    }

    // Pagination toujours active ; `page` était ignoré jusqu'ici (pas de skip)
    const limitEffectif = limit ?? DEFAULT_PAGE_SIZE
    const pageEffective = page ?? 1

    const [albums, total] = await Promise.all([
      prisma.album.findMany({
        where,
        include: {
          artiste: true,
          _count: {
            select: { chansons: true }
          }
        },
        take: limitEffectif,
        skip: (pageEffective - 1) * limitEffectif,
        orderBy: { annee_sortie: 'desc' }
      }),
      // Même `where` que la liste : un filtre différent donnerait un total faux
      prisma.album.count({ where }),
    ])

    return apiSuccess({
      albums,
      pagination: paginationMeta(total, pageEffective, limitEffectif),
    })
  } catch (error) {
    console.error('Erreur GET /api/albums:', error)
    return apiError('Erreur lors de la récupération des albums', 500)
  }
}

// POST /api/albums - Créer un nouvel album (ADMIN ONLY)
export const POST = invalidatesCatalogue(withAdmin(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    
    // Validation avec Zod
    const validation = await validateRequestBody(request, albumSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_artiste, titre, slug, annee_sortie, couverture, description } = validation.data

    const album = await prisma.album.create({
      data: {
        id_artiste,
        titre,
        slug,
        annee_sortie,
        couverture,
        description,
        // Couleur dominante de la couverture (fond teinté de la page chanson et du lecteur)
        ...(await coverColorUpdate(couverture, null))
      },
      include: {
        artiste: true
      }
    })

    // Journaliser la création
    if (session?.user?.id) {
      await logModification({
        userId: parseInt(session.user.id),
        action: 'CREATE',
        entite: 'album',
        idEntite: album.id_album,
        nomEntite: album.titre,
        details: {
          artiste: album.artiste.nom,
          annee_sortie: album.annee_sortie,
          slug: album.slug
        }
      })
    }

    // Notifier les abonnés de l'artiste
    await notifyNewAlbum({
      artisteId: album.id_artiste,
      artisteNom: album.artiste.nom,
      albumTitre: album.titre,
      albumSlug: album.slug
    })

    return apiSuccess(album, 'Album créé avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/albums:', error)
    
    if (error.code === 'P2002') {
      return apiError('Un album avec ce slug existe déjà', 409)
    }

    if (error.code === 'P2003') {
      return apiError('L\'artiste spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de la création de l\'album', 500)
  }
}))

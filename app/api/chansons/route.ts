import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { chansonSchema, chansonQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/chansons - Liste toutes les chansons (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, chansonQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit, artiste_id, album_id, search, singles } = validation.data

    const where: any = {}
    
    if (artiste_id) {
      where.id_artiste = artiste_id
    }
    
    if (album_id) {
      where.id_album = album_id
    }

    if (singles === 'true') {
      where.est_single = true
    }
    
    if (search) {
      where.OR = [
        { titre: { contains: search, mode: 'insensitive' as const } },
        { lyrics_synchronises: { contains: search, mode: 'insensitive' as const } }
      ]
    }

    const chansons = await prisma.chanson.findMany({
      where,
      include: {
        artiste: true,
        album: true,
        _count: {
          select: {
            commentaires: true,
            ecoutes: true
          }
        }
      },
      take: limit,
      orderBy: { titre: 'asc' }
    })

    return apiSuccess(chansons)
  } catch (error) {
    console.error('Erreur GET /api/chansons:', error)
    return apiError('Erreur lors de la récupération des chansons', 500)
  }
}

// POST /api/chansons - Créer une nouvelle chanson (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, chansonSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { id_artiste, id_album, titre, slug, youtube_url, lyrics_synchronises, est_single } = validation.data

    const chanson = await prisma.chanson.create({
      data: {
        id_artiste,
        id_album: id_album || null,
        titre,
        slug,
        youtube_url,
        lyrics_synchronises,
        est_single
      },
      include: {
        artiste: true,
        album: true
      }
    })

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
})

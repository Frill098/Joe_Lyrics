import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { albumSchema, albumQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/albums - Liste tous les albums (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, albumQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit, artiste_id, search } = validation.data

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

    const albums = await prisma.album.findMany({
      where,
      include: {
        artiste: true,
        _count: {
          select: { chansons: true }
        }
      },
      take: limit,
      orderBy: { annee_sortie: 'desc' }
    })

    return apiSuccess(albums)
  } catch (error) {
    console.error('Erreur GET /api/albums:', error)
    return apiError('Erreur lors de la récupération des albums', 500)
  }
}

// POST /api/albums - Créer un nouvel album (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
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
        description
      },
      include: {
        artiste: true
      }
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
})

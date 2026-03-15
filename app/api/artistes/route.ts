import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { artisteSchema } from '@/lib/validations'
import { validateRequestBody } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'

// GET /api/artistes - Liste tous les artistes (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const search = searchParams.get('search')

    const where = search
      ? {
          OR: [
            { nom: { contains: search, mode: 'insensitive' as const } },
            { biographie: { contains: search, mode: 'insensitive' as const } }
          ]
        }
      : {}

    const artistes = await prisma.artiste.findMany({
      where,
      include: {
        _count: {
          select: {
            albums: true,
            chansons: true,
            abonnements: true
          }
        }
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: { nom: 'asc' }
    })

    return NextResponse.json(artistes)
  } catch (error) {
    console.error('Erreur GET /api/artistes:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des artistes' },
      { status: 500 }
    )
  }
}

// POST /api/artistes - Créer un nouvel artiste (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, artisteSchema);
    if (!validation.success) {
      return validation.response;
    }

    const { nom, slug, photo, bio, dateNaissance, nationalite } = validation.data;

    const artiste = await prisma.artiste.create({
      data: {
        nom,
        slug,
        photo,
        biographie: bio,
        liens_sociaux: null,
      }
    })

    return apiSuccess(artiste, 'Artiste créé avec succès', 201);
  } catch (error: any) {
    console.error('Erreur POST /api/artistes:', error)
    
    if (error.code === 'P2002') {
      return apiError('Un artiste avec ce slug existe déjà', 409);
    }

    return apiError('Erreur lors de la création de l\'artiste', 500);
  }
})

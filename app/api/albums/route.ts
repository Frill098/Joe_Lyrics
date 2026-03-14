import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/albums - Liste tous les albums (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const artisteId = searchParams.get('artiste_id')
    const search = searchParams.get('search')

    const where: any = {}
    
    if (artisteId) {
      where.id_artiste = parseInt(artisteId)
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
      take: limit ? parseInt(limit) : undefined,
      orderBy: { annee_sortie: 'desc' }
    })

    return NextResponse.json(albums)
  } catch (error) {
    console.error('Erreur GET /api/albums:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des albums' },
      { status: 500 }
    )
  }
}

// POST /api/albums - Créer un nouvel album (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_artiste, titre, slug, annee_sortie, couverture, description } = body

    if (!id_artiste || !titre || !slug || !annee_sortie) {
      return NextResponse.json(
        { error: 'Les champs id_artiste, titre, slug et annee_sortie sont requis' },
        { status: 400 }
      )
    }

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

    return NextResponse.json(album, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/albums:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Un album avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'artiste spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'album' },
      { status: 500 }
    )
  }
})

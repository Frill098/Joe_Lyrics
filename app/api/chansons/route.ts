import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/chansons - Liste toutes les chansons (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const artisteId = searchParams.get('artiste_id')
    const albumId = searchParams.get('album_id')
    const search = searchParams.get('search')
    const singles = searchParams.get('singles')

    const where: any = {}
    
    if (artisteId) {
      where.id_artiste = parseInt(artisteId)
    }
    
    if (albumId) {
      where.id_album = parseInt(albumId)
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
      take: limit ? parseInt(limit) : undefined,
      orderBy: { titre: 'asc' }
    })

    return NextResponse.json(chansons)
  } catch (error) {
    console.error('Erreur GET /api/chansons:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des chansons' },
      { status: 500 }
    )
  }
}

// POST /api/chansons - Créer une nouvelle chanson (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_artiste, id_album, titre, slug, youtube_url, lyrics_synchronises, est_single } = body

    if (!id_artiste || !titre || !slug) {
      return NextResponse.json(
        { error: 'Les champs id_artiste, titre et slug sont requis' },
        { status: 400 }
      )
    }

    const chanson = await prisma.chanson.create({
      data: {
        id_artiste,
        id_album: id_album || null,
        titre,
        slug,
        youtube_url,
        lyrics_synchronises,
        est_single: est_single || false
      },
      include: {
        artiste: true,
        album: true
      }
    })

    return NextResponse.json(chanson, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/chansons:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Une chanson avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'artiste ou l\'album spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de la chanson' },
      { status: 500 }
    )
  }
})

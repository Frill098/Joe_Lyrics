import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/artistes/[slug] - Récupérer un artiste par slug (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const artiste = await prisma.artiste.findUnique({
      where: { slug: params.slug },
      include: {
        albums: {
          orderBy: { annee_sortie: 'desc' }
        },
        chansons: {
          include: {
            album: true
          },
          orderBy: { titre: 'asc' }
        },
        _count: {
          select: {
            abonnements: true,
            evenements: true
          }
        }
      }
    })

    if (!artiste) {
      return NextResponse.json(
        { error: 'Artiste non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(artiste)
  } catch (error) {
    console.error('Erreur GET /api/artistes/[slug]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'artiste' },
      { status: 500 }
    )
  }
}

// PUT /api/artistes/[slug] - Mettre à jour un artiste (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    const body = await request.json()
    const { nom, slug, photo, biographie, liens_sociaux } = body

    const artiste = await prisma.artiste.update({
      where: { slug: params.slug },
      data: {
        ...(nom && { nom }),
        ...(slug && { slug }),
        ...(photo !== undefined && { photo }),
        ...(biographie !== undefined && { biographie }),
        ...(liens_sociaux !== undefined && { liens_sociaux })
      }
    })

    return NextResponse.json(artiste)
  } catch (error: any) {
    console.error('Erreur PUT /api/artistes/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Artiste non trouvé' },
        { status: 404 }
      )
    }

    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Un artiste avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'artiste' },
      { status: 500 }
    )
  }
})

// DELETE /api/artistes/[slug] - Supprimer un artiste (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    await prisma.artiste.delete({
      where: { slug: params.slug }
    })

    return NextResponse.json({ message: 'Artiste supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/artistes/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Artiste non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'artiste' },
      { status: 500 }
    )
  }
})

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/albums/[slug] - Récupérer un album par slug (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const album = await prisma.album.findUnique({
      where: { slug: params.slug },
      include: {
        artiste: true,
        chansons: {
          orderBy: { titre: 'asc' }
        }
      }
    })

    if (!album) {
      return NextResponse.json(
        { error: 'Album non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(album)
  } catch (error) {
    console.error('Erreur GET /api/albums/[slug]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'album' },
      { status: 500 }
    )
  }
}

// PUT /api/albums/[slug] - Mettre à jour un album (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    const body = await request.json()
    const { titre, slug, annee_sortie, couverture, description } = body

    const album = await prisma.album.update({
      where: { slug: params.slug },
      data: {
        ...(titre && { titre }),
        ...(slug && { slug }),
        ...(annee_sortie && { annee_sortie }),
        ...(couverture !== undefined && { couverture }),
        ...(description !== undefined && { description })
      },
      include: {
        artiste: true
      }
    })

    return NextResponse.json(album)
  } catch (error: any) {
    console.error('Erreur PUT /api/albums/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Album non trouvé' },
        { status: 404 }
      )
    }

    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Un album avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'album' },
      { status: 500 }
    )
  }
})

// DELETE /api/albums/[slug] - Supprimer un album (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    await prisma.album.delete({
      where: { slug: params.slug }
    })

    return NextResponse.json({ message: 'Album supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/albums/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Album non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'album' },
      { status: 500 }
    )
  }
})

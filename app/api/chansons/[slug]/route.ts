import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/chansons/[slug] - Récupérer une chanson par slug (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const chanson = await prisma.chanson.findUnique({
      where: { slug: params.slug },
      include: {
        artiste: true,
        album: true,
        commentaires: {
          include: {
            utilisateur: {
              select: {
                id_utilisateur: true,
                nom: true
              }
            }
          },
          orderBy: { date_commentaire: 'desc' }
        },
        _count: {
          select: { ecoutes: true }
        }
      }
    })

    if (!chanson) {
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json(chanson)
  } catch (error) {
    console.error('Erreur GET /api/chansons/[slug]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la chanson' },
      { status: 500 }
    )
  }
}

// PUT /api/chansons/[slug] - Mettre à jour une chanson (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    const body = await request.json()
    const { titre, slug, id_album, youtube_url, lyrics_synchronises, est_single } = body

    const chanson = await prisma.chanson.update({
      where: { slug: params.slug },
      data: {
        ...(titre && { titre }),
        ...(slug && { slug }),
        ...(id_album !== undefined && { id_album }),
        ...(youtube_url !== undefined && { youtube_url }),
        ...(lyrics_synchronises !== undefined && { lyrics_synchronises }),
        ...(est_single !== undefined && { est_single })
      },
      include: {
        artiste: true,
        album: true
      }
    })

    return NextResponse.json(chanson)
  } catch (error: any) {
    console.error('Erreur PUT /api/chansons/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Une chanson avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la chanson' },
      { status: 500 }
    )
  }
})

// DELETE /api/chansons/[slug] - Supprimer une chanson (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    await prisma.chanson.delete({
      where: { slug: params.slug }
    })

    return NextResponse.json({ message: 'Chanson supprimée avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/chansons/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Chanson non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la chanson' },
      { status: 500 }
    )
  }
})

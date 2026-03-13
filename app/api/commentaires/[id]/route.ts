import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/commentaires/[id] - Récupérer un commentaire par ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const commentaire = await prisma.commentaire.findUnique({
      where: { id_commentaire: parseInt(params.id) },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        },
        chanson: {
          select: {
            id_chanson: true,
            titre: true,
            slug: true
          }
        }
      }
    })

    if (!commentaire) {
      return NextResponse.json(
        { error: 'Commentaire non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(commentaire)
  } catch (error) {
    console.error('Erreur GET /api/commentaires/[id]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du commentaire' },
      { status: 500 }
    )
  }
}

// PUT /api/commentaires/[id] - Mettre à jour un commentaire
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { contenu } = body

    if (!contenu) {
      return NextResponse.json(
        { error: 'Le contenu est requis' },
        { status: 400 }
      )
    }

    const commentaire = await prisma.commentaire.update({
      where: { id_commentaire: parseInt(params.id) },
      data: { contenu },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      }
    })

    return NextResponse.json(commentaire)
  } catch (error: any) {
    console.error('Erreur PUT /api/commentaires/[id]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Commentaire non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du commentaire' },
      { status: 500 }
    )
  }
}

// DELETE /api/commentaires/[id] - Supprimer un commentaire
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.commentaire.delete({
      where: { id_commentaire: parseInt(params.id) }
    })

    return NextResponse.json({ message: 'Commentaire supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/commentaires/[id]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Commentaire non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression du commentaire' },
      { status: 500 }
    )
  }
}

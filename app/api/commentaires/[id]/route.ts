import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'

// GET /api/commentaires/[id] - Récupérer un commentaire par ID (PUBLIC)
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

// PUT /api/commentaires/[id] - Mettre à jour un commentaire (OWNER OR ADMIN)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  try {
    // Récupérer le commentaire
    const commentaire = await prisma.commentaire.findUnique({
      where: { id_commentaire: parseInt(params.id) }
    })

    if (!commentaire) {
      return NextResponse.json({ error: 'Commentaire non trouvé' }, { status: 404 })
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(commentaire.id_utilisateur)
    if (!canModify) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const body = await request.json()
    const { contenu } = body

    if (!contenu) {
      return NextResponse.json(
        { error: 'Le contenu est requis' },
        { status: 400 }
      )
    }

    const updated = await prisma.commentaire.update({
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

    return NextResponse.json(updated)
  } catch (error: any) {
    console.error('Erreur PUT /api/commentaires/[id]:', error)
    
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du commentaire' },
      { status: 500 }
    )
  }
}

// DELETE /api/commentaires/[id] - Supprimer un commentaire (OWNER OR ADMIN)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  try {
    // Récupérer le commentaire
    const commentaire = await prisma.commentaire.findUnique({
      where: { id_commentaire: parseInt(params.id) }
    })

    if (!commentaire) {
      return NextResponse.json({ error: 'Commentaire non trouvé' }, { status: 404 })
    }

    // Vérifier les permissions
    const canModify = await canModifyResource(commentaire.id_utilisateur)
    if (!canModify) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    await prisma.commentaire.delete({
      where: { id_commentaire: parseInt(params.id) }
    })

    return NextResponse.json({ message: 'Commentaire supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/commentaires/[id]:', error)
    
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du commentaire' },
      { status: 500 }
    )
  }
}

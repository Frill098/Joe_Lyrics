import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'

// GET /api/commentaires - Liste tous les commentaires (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const chansonId = searchParams.get('chanson_id')
    const utilisateurId = searchParams.get('utilisateur_id')
    const limit = searchParams.get('limit')

    const where: any = {}
    
    if (chansonId) {
      where.id_chanson = parseInt(chansonId)
    }
    
    if (utilisateurId) {
      where.id_utilisateur = parseInt(utilisateurId)
    }

    const commentaires = await prisma.commentaire.findMany({
      where,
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
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: { date_commentaire: 'desc' }
    })

    return NextResponse.json(commentaires)
  } catch (error) {
    console.error('Erreur GET /api/commentaires:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des commentaires' },
      { status: 500 }
    )
  }
}

// POST /api/commentaires - Créer un nouveau commentaire (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_utilisateur, id_chanson, contenu } = body

    if (!id_utilisateur || !id_chanson || !contenu) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      )
    }

    const commentaire = await prisma.commentaire.create({
      data: {
        id_utilisateur,
        id_chanson,
        contenu
      },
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

    return NextResponse.json(commentaire, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/commentaires:', error)
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'utilisateur ou la chanson spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création du commentaire' },
      { status: 500 }
    )
  }
})

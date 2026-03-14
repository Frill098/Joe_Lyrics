import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'

// GET /api/abonnements - Liste tous les abonnements d'un utilisateur (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const utilisateurId = searchParams.get('utilisateur_id')
    const artisteId = searchParams.get('artiste_id')

    const where: any = {}
    
    if (utilisateurId) {
      where.id_utilisateur = parseInt(utilisateurId)
    }
    
    if (artisteId) {
      where.id_artiste = parseInt(artisteId)
    }

    const abonnements = await prisma.abonnement.findMany({
      where,
      include: {
        artiste: {
          select: {
            id_artiste: true,
            nom: true,
            slug: true,
            photo: true
          }
        },
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      },
      orderBy: { date_abonnement: 'desc' }
    })

    return NextResponse.json(abonnements)
  } catch (error) {
    console.error('Erreur GET /api/abonnements:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des abonnements' },
      { status: 500 }
    )
  }
}

// POST /api/abonnements - S'abonner à un artiste (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_utilisateur, id_artiste } = body

    if (!id_utilisateur || !id_artiste) {
      return NextResponse.json(
        { error: 'L\'ID utilisateur et l\'ID artiste sont requis' },
        { status: 400 }
      )
    }

    // Vérifier si l'abonnement existe déjà
    const existant = await prisma.abonnement.findFirst({
      where: {
        id_utilisateur,
        id_artiste
      }
    })

    if (existant) {
      return NextResponse.json(
        { error: 'Vous êtes déjà abonné à cet artiste' },
        { status: 409 }
      )
    }

    const abonnement = await prisma.abonnement.create({
      data: {
        id_utilisateur,
        id_artiste
      },
      include: {
        artiste: {
          select: {
            id_artiste: true,
            nom: true,
            slug: true,
            photo: true
          }
        }
      }
    })

    return NextResponse.json(abonnement, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/abonnements:', error)
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'utilisateur ou l\'artiste spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'abonnement' },
      { status: 500 }
    )
  }
})

// DELETE /api/abonnements - Se désabonner d'un artiste (AUTH REQUIRED)
export const DELETE = withAuth(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const utilisateurId = searchParams.get('utilisateur_id')
    const artisteId = searchParams.get('artiste_id')

    if (!utilisateurId || !artisteId) {
      return NextResponse.json(
        { error: 'L\'ID utilisateur et l\'ID artiste sont requis' },
        { status: 400 }
      )
    }

    const abonnement = await prisma.abonnement.findFirst({
      where: {
        id_utilisateur: parseInt(utilisateurId),
        id_artiste: parseInt(artisteId)
      }
    })

    if (!abonnement) {
      return NextResponse.json(
        { error: 'Abonnement non trouvé' },
        { status: 404 }
      )
    }

    await prisma.abonnement.delete({
      where: { id_abonnement: abonnement.id_abonnement }
    })

    return NextResponse.json({ message: 'Désabonnement réussi' })
  } catch (error) {
    console.error('Erreur DELETE /api/abonnements:', error)
    return NextResponse.json(
      { error: 'Erreur lors du désabonnement' },
      { status: 500 }
    )
  }
})

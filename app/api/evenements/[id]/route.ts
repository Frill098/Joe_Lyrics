import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/evenements/[id] - Récupérer un événement par ID (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const evenement = await prisma.evenement.findUnique({
      where: { id_evenement: parseInt(params.id) },
      include: {
        artistes: true
      }
    })

    if (!evenement) {
      return NextResponse.json(
        { error: 'Événement non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(evenement)
  } catch (error) {
    console.error('Erreur GET /api/evenements/[id]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'événement' },
      { status: 500 }
    )
  }
}

// PUT /api/evenements/[id] - Mettre à jour un événement (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    const body = await request.json()
    const { titre, description, date_evenement, lieu, affiche, artiste_ids } = body

    const data: any = {}
    if (titre) data.titre = titre
    if (description !== undefined) data.description = description
    if (date_evenement) data.date_evenement = new Date(date_evenement)
    if (lieu) data.lieu = lieu
    if (affiche !== undefined) data.affiche = affiche

    // Gérer la mise à jour des artistes
    if (artiste_ids) {
      data.artistes = {
        set: artiste_ids.map((id: number) => ({ id_artiste: id }))
      }
    }

    const evenement = await prisma.evenement.update({
      where: { id_evenement: parseInt(params.id) },
      data,
      include: {
        artistes: true
      }
    })

    return NextResponse.json(evenement)
  } catch (error: any) {
    console.error('Erreur PUT /api/evenements/[id]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Événement non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'événement' },
      { status: 500 }
    )
  }
})

// DELETE /api/evenements/[id] - Supprimer un événement (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  try {
    await prisma.evenement.delete({
      where: { id_evenement: parseInt(params.id) }
    })

    return NextResponse.json({ message: 'Événement supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/evenements/[id]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Événement non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'événement' },
      { status: 500 }
    )
  }
})

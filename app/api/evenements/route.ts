import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/evenements - Liste tous les événements (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const artisteId = searchParams.get('artiste_id')
    const aVenir = searchParams.get('a_venir')

    const where: any = {}

    if (aVenir === 'true') {
      where.date_evenement = {
        gte: new Date()
      }
    }

    const evenements = await prisma.evenement.findMany({
      where,
      include: {
        artistes: true
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: { date_evenement: 'asc' }
    })

    // Filtrer par artiste si nécessaire
    let evenementsFiltres = evenements
    if (artisteId) {
      evenementsFiltres = evenements.filter(evt =>
        evt.artistes.some(a => a.id_artiste === parseInt(artisteId))
      )
    }

    return NextResponse.json(evenementsFiltres)
  } catch (error) {
    console.error('Erreur GET /api/evenements:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des événements' },
      { status: 500 }
    )
  }
}

// POST /api/evenements - Créer un nouvel événement (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { titre, description, date_evenement, lieu, affiche, artiste_ids } = body

    if (!titre || !date_evenement || !lieu) {
      return NextResponse.json(
        { error: 'Le titre, la date et le lieu sont requis' },
        { status: 400 }
      )
    }

    const evenement = await prisma.evenement.create({
      data: {
        titre,
        description,
        date_evenement: new Date(date_evenement),
        lieu,
        affiche,
        ...(artiste_ids && artiste_ids.length > 0 && {
          artistes: {
            connect: artiste_ids.map((id: number) => ({ id_artiste: id }))
          }
        })
      },
      include: {
        artistes: true
      }
    })

    return NextResponse.json(evenement, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/evenements:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Un ou plusieurs artistes spécifiés n\'existent pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'événement' },
      { status: 500 }
    )
  }
})

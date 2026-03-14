import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'

// GET /api/ecoutes - Liste les écoutes (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const utilisateurId = searchParams.get('utilisateur_id')
    const chansonId = searchParams.get('chanson_id')
    const limit = searchParams.get('limit')

    const where: any = {}
    
    if (utilisateurId) {
      where.id_utilisateur = parseInt(utilisateurId)
    }
    
    if (chansonId) {
      where.id_chanson = parseInt(chansonId)
    }

    const ecoutes = await prisma.ecoute.findMany({
      where,
      include: {
        chanson: {
          include: {
            artiste: {
              select: {
                nom: true,
                slug: true
              }
            }
          }
        },
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: { date_ecoute: 'desc' }
    })

    return NextResponse.json(ecoutes)
  } catch (error) {
    console.error('Erreur GET /api/ecoutes:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des écoutes' },
      { status: 500 }
    )
  }
}

// POST /api/ecoutes - Enregistrer une écoute (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_utilisateur, id_chanson } = body

    if (!id_utilisateur || !id_chanson) {
      return NextResponse.json(
        { error: 'L\'ID utilisateur et l\'ID chanson sont requis' },
        { status: 400 }
      )
    }

    const ecoute = await prisma.ecoute.create({
      data: {
        id_utilisateur,
        id_chanson
      },
      include: {
        chanson: {
          select: {
            titre: true,
            slug: true
          }
        }
      }
    })

    return NextResponse.json(ecoute, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/ecoutes:', error)
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'utilisateur ou la chanson spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de l\'enregistrement de l\'écoute' },
      { status: 500 }
    )
  }
})

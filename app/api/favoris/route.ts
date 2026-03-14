import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'

// GET /api/favoris - Liste tous les favoris d'un utilisateur (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const utilisateurId = searchParams.get('utilisateur_id')
    const typeCible = searchParams.get('type_cible')

    if (!utilisateurId) {
      return NextResponse.json(
        { error: 'L\'ID utilisateur est requis' },
        { status: 400 }
      )
    }

    const where: any = {
      id_utilisateur: parseInt(utilisateurId)
    }

    if (typeCible && (typeCible === 'chanson' || typeCible === 'artiste')) {
      where.type_cible = typeCible
    }

    const favoris = await prisma.favori.findMany({
      where,
      orderBy: { date_ajout: 'desc' }
    })

    // Enrichir avec les données des cibles
    const favorisEnrichis = await Promise.all(
      favoris.map(async (favori) => {
        if (favori.type_cible === 'chanson') {
          const chanson = await prisma.chanson.findUnique({
            where: { id_chanson: favori.id_cible },
            include: {
              artiste: {
                select: { nom: true, slug: true }
              }
            }
          })
          return { ...favori, cible: chanson }
        } else if (favori.type_cible === 'artiste') {
          const artiste = await prisma.artiste.findUnique({
            where: { id_artiste: favori.id_cible }
          })
          return { ...favori, cible: artiste }
        }
        return favori
      })
    )

    return NextResponse.json(favorisEnrichis)
  } catch (error) {
    console.error('Erreur GET /api/favoris:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des favoris' },
      { status: 500 }
    )
  }
}

// POST /api/favoris - Ajouter un favori (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_utilisateur, id_cible, type_cible } = body

    if (!id_utilisateur || !id_cible || !type_cible) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      )
    }

    if (type_cible !== 'chanson' && type_cible !== 'artiste') {
      return NextResponse.json(
        { error: 'Le type_cible doit être "chanson" ou "artiste"' },
        { status: 400 }
      )
    }

    // Vérifier si le favori existe déjà
    const existant = await prisma.favori.findFirst({
      where: {
        id_utilisateur,
        id_cible,
        type_cible
      }
    })

    if (existant) {
      return NextResponse.json(
        { error: 'Ce favori existe déjà' },
        { status: 409 }
      )
    }

    const favori = await prisma.favori.create({
      data: {
        id_utilisateur,
        id_cible,
        type_cible
      }
    })

    return NextResponse.json(favori, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/favoris:', error)
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'utilisateur spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de l\'ajout du favori' },
      { status: 500 }
    )
  }
})

// DELETE /api/favoris - Supprimer un favori (AUTH REQUIRED)
export const DELETE = withAuth(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const utilisateurId = searchParams.get('utilisateur_id')
    const idCible = searchParams.get('id_cible')
    const typeCible = searchParams.get('type_cible')

    if (!utilisateurId || !idCible || !typeCible) {
      return NextResponse.json(
        { error: 'Tous les paramètres sont requis' },
        { status: 400 }
      )
    }

    const favori = await prisma.favori.findFirst({
      where: {
        id_utilisateur: parseInt(utilisateurId),
        id_cible: parseInt(idCible),
        type_cible: typeCible as any
      }
    })

    if (!favori) {
      return NextResponse.json(
        { error: 'Favori non trouvé' },
        { status: 404 }
      )
    }

    await prisma.favori.delete({
      where: { id_favori: favori.id_favori }
    })

    return NextResponse.json({ message: 'Favori supprimé avec succès' })
  } catch (error) {
    console.error('Erreur DELETE /api/favoris:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du favori' },
      { status: 500 }
    )
  }
})

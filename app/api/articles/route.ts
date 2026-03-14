import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/articles - Liste tous les articles (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const search = searchParams.get('search')

    const where = search
      ? {
          OR: [
            { titre: { contains: search, mode: 'insensitive' as const } },
            { contenu: { contains: search, mode: 'insensitive' as const } }
          ]
        }
      : {}

    const articles = await prisma.article.findMany({
      where,
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: { date_publication: 'desc' }
    })

    return NextResponse.json(articles)
  } catch (error) {
    console.error('Erreur GET /api/articles:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des articles' },
      { status: 500 }
    )
  }
}

// POST /api/articles - Créer un nouvel article (ADMIN ONLY)
export const POST = withAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const { id_utilisateur, titre, slug, contenu } = body

    if (!id_utilisateur || !titre || !slug || !contenu) {
      return NextResponse.json(
        { error: 'Tous les champs sont requis' },
        { status: 400 }
      )
    }

    const article = await prisma.article.create({
      data: {
        id_utilisateur,
        titre,
        slug,
        contenu
      },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true
          }
        }
      }
    })

    return NextResponse.json(article, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/articles:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Un article avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'L\'utilisateur spécifié n\'existe pas' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'article' },
      { status: 500 }
    )
  }
})

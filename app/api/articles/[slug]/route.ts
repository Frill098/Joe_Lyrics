import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'

// GET /api/articles/[slug] - Récupérer un article par slug (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const article = await prisma.article.findUnique({
      where: { slug: params.slug },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true,
            role: true
          }
        }
      }
    })

    if (!article) {
      return NextResponse.json(
        { error: 'Article non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(article)
  } catch (error) {
    console.error('Erreur GET /api/articles/[slug]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'article' },
      { status: 500 }
    )
  }
}

// PUT /api/articles/[slug] - Mettre à jour un article (ADMIN ONLY)
export const PUT = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    const body = await request.json()
    const { titre, slug, contenu } = body

    const article = await prisma.article.update({
      where: { slug: params.slug },
      data: {
        ...(titre && { titre }),
        ...(slug && { slug }),
        ...(contenu && { contenu })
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

    return NextResponse.json(article)
  } catch (error: any) {
    console.error('Erreur PUT /api/articles/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Article non trouvé' },
        { status: 404 }
      )
    }

    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Un article avec ce slug existe déjà' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'article' },
      { status: 500 }
    )
  }
})

// DELETE /api/articles/[slug] - Supprimer un article (ADMIN ONLY)
export const DELETE = withAdmin(async (
  request: NextRequest,
  { params }: { params: { slug: string } }
) => {
  try {
    await prisma.article.delete({
      where: { slug: params.slug }
    })

    return NextResponse.json({ message: 'Article supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/articles/[slug]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Article non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'article' },
      { status: 500 }
    )
  }
})

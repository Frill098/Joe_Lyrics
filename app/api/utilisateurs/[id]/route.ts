import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'
import { hashPassword } from '@/lib/password'

// GET /api/utilisateurs/[id] - Récupérer un utilisateur par ID (OWNER OR ADMIN)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  // Vérifier les permissions
  const canView = await canModifyResource(parseInt(params.id))
  if (!canView) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  try {
    const utilisateur = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: parseInt(params.id) },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true,
        commentaires: {
          include: {
            chanson: {
              select: {
                titre: true,
                slug: true
              }
            }
          },
          orderBy: { date_commentaire: 'desc' },
          take: 10
        },
        favoris: {
          orderBy: { date_ajout: 'desc' }
        },
        abonnements: {
          include: {
            artiste: {
              select: {
                nom: true,
                slug: true,
                photo: true
              }
            }
          }
        }
      }
    })

    if (!utilisateur) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(utilisateur)
  } catch (error) {
    console.error('Erreur GET /api/utilisateurs/[id]:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'utilisateur' },
      { status: 500 }
    )
  }
}

// PUT /api/utilisateurs/[id] - Mettre à jour un utilisateur (OWNER OR ADMIN)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  // Vérifier les permissions
  const canModify = await canModifyResource(parseInt(params.id))
  if (!canModify) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { nom, email, mot_de_passe } = body

    const data: any = {}
    if (nom) data.nom = nom
    if (email) data.email = email
    if (mot_de_passe) {
      // Hasher le nouveau mot de passe
      data.mot_de_passe = await hashPassword(mot_de_passe)
    }

    const utilisateur = await prisma.utilisateur.update({
      where: { id_utilisateur: parseInt(params.id) },
      data,
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true
      }
    })

    return NextResponse.json(utilisateur)
  } catch (error: any) {
    console.error('Erreur PUT /api/utilisateurs/[id]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Cet email est déjà utilisé' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'utilisateur' },
      { status: 500 }
    )
  }
}

// DELETE /api/utilisateurs/[id] - Supprimer un utilisateur (OWNER OR ADMIN)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Vérifier l'authentification
  const auth = await requireAuth()
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  // Vérifier les permissions
  const canModify = await canModifyResource(parseInt(params.id))
  if (!canModify) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }

  try {
    await prisma.utilisateur.delete({
      where: { id_utilisateur: parseInt(params.id) }
    })

    return NextResponse.json({ message: 'Utilisateur supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/utilisateurs/[id]:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'utilisateur' },
      { status: 500 }
    )
  }
}

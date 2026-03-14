import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { hashPassword } from '@/lib/password'

// GET /api/utilisateurs - Liste tous les utilisateurs (ADMIN ONLY)
export const GET = withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')

    const utilisateurs = await prisma.utilisateur.findMany({
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true,
        _count: {
          select: {
            commentaires: true,
            favoris: true,
            abonnements: true
          }
        }
      },
      take: limit ? parseInt(limit) : undefined,
      orderBy: { date_inscription: 'desc' }
    })

    return NextResponse.json(utilisateurs)
  } catch (error) {
    console.error('Erreur GET /api/utilisateurs:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des utilisateurs' },
      { status: 500 }
    )
  }
})

// POST /api/utilisateurs - Créer un nouvel utilisateur (PUBLIC - inscription)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nom, email, mot_de_passe } = body

    if (!nom || !email || !mot_de_passe) {
      return NextResponse.json(
        { error: 'Le nom, l\'email et le mot de passe sont requis' },
        { status: 400 }
      )
    }

    // Hasher le mot de passe
    const hashedPassword = await hashPassword(mot_de_passe)

    const utilisateur = await prisma.utilisateur.create({
      data: {
        nom,
        email,
        mot_de_passe: hashedPassword
      },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true
      }
    })

    return NextResponse.json(utilisateur, { status: 201 })
  } catch (error: any) {
    console.error('Erreur POST /api/utilisateurs:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Un utilisateur avec cet email existe déjà' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'utilisateur' },
      { status: 500 }
    )
  }
}
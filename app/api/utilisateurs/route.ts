import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { hashPassword } from '@/lib/password'
import { utilisateurSchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { z } from 'zod'

const utilisateurQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
})

// GET /api/utilisateurs - Liste tous les utilisateurs (ADMIN ONLY)
export const GET = withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, utilisateurQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit } = validation.data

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
      take: limit,
      orderBy: { date_inscription: 'desc' }
    })

    return apiSuccess(utilisateurs)
  } catch (error) {
    console.error('Erreur GET /api/utilisateurs:', error)
    return apiError('Erreur lors de la récupération des utilisateurs', 500)
  }
})

// POST /api/utilisateurs - Créer un nouvel utilisateur (PUBLIC - inscription)
export async function POST(request: NextRequest) {
  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, utilisateurSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { nom, email, motDePasse, role } = validation.data

    // Hasher le mot de passe
    const hashedPassword = await hashPassword(motDePasse)

    const utilisateur = await prisma.utilisateur.create({
      data: {
        nom,
        email,
        mot_de_passe: hashedPassword,
        role: role ? role.toLowerCase() as 'user' | 'admin' : 'user'
      },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true
      }
    })

    return apiSuccess(utilisateur, 'Utilisateur créé avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/utilisateurs:', error)
    
    if (error.code === 'P2002') {
      return apiError('Un utilisateur avec cet email existe déjà', 409)
    }

    return apiError('Erreur lors de la création de l\'utilisateur', 500)
  }
}
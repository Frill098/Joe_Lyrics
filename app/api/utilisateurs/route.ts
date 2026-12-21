import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { hashPassword } from '@/lib/password'
import { utilisateurSchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { checkRateLimit, getClientIp, tooManyRequests, RATE_LIMITS } from '@/lib/rate-limit'
import { sendVerificationEmail } from '@/lib/email-verification'
import { z } from 'zod'
import { MAX_PAGE_SIZE } from '@/lib/validations'

const utilisateurQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number)
    .pipe(z.number().int().min(1).max(MAX_PAGE_SIZE)).optional(),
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
        photo_profil: true,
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
  const limit = await checkRateLimit(RATE_LIMITS.register, getClientIp(request.headers))
  if (!limit.allowed) return tooManyRequests(limit.retryAfterSeconds)

  try {
    // Validation avec Zod
    const validation = await validateRequestBody(request, utilisateurSchema)
    if (validation.success === false) {
      return validation.response
    }

    const { nom, email, motDePasse } = validation.data

    // Hasher le mot de passe
    const hashedPassword = await hashPassword(motDePasse)

    const utilisateur = await prisma.utilisateur.create({
      data: {
        nom,
        email,
        mot_de_passe: hashedPassword,
        // Règle « un seul admin » : l'inscription publique crée toujours un utilisateur
        role: 'user'
      },
      select: {
        id_utilisateur: true,
        nom: true,
        email: true,
        role: true,
        date_inscription: true
      }
    })

    // Lien de confirmation : un échec d'envoi ne bloque pas l'inscription (renvoi possible depuis le compte)
    try {
      await sendVerificationEmail(prisma, utilisateur)
    } catch (error) {
      console.error("Email de confirmation non envoyé à l'inscription:", error)
    }

    return apiSuccess(utilisateur, 'Utilisateur créé avec succès', 201)
  } catch (error) {
    console.error('Erreur POST /api/utilisateurs:', error)

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return apiError('Un compte existe déjà avec cet email', 409)
    }

    return apiError('Erreur lors de la création de l\'utilisateur', 500)
  }
}
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { apiSuccess, apiError, handleApiError } from '@/lib/api-response'
import { sendVerificationEmail } from '@/lib/email-verification'
import { checkRateLimit, tooManyRequests, RATE_LIMITS } from '@/lib/rate-limit'

// POST /api/auth/resend-verification — renvoie le lien à l'adresse du compte connecté (AUTH REQUIRED)
export const POST = withAuth(async (_request: NextRequest, _context, session) => {
  const limit = await checkRateLimit(RATE_LIMITS.verificationEmail, String(session.userId))
  if (!limit.allowed) return tooManyRequests(limit.retryAfterSeconds)

  try {
    const user = await prisma.utilisateur.findUnique({
      where: { id_utilisateur: session.userId },
      select: { id_utilisateur: true, nom: true, email: true, email_verifie_le: true },
    })
    if (!user) return apiError('Utilisateur non trouvé', 404)
    if (user.email_verifie_le) return apiSuccess(null, 'Votre adresse est déjà confirmée')

    await sendVerificationEmail(prisma, user)
    return apiSuccess(null, `Un lien de confirmation a été envoyé à ${user.email}`)
  } catch (error) {
    return handleApiError(error, 'POST /api/auth/resend-verification', 'Le service d\'email est momentanément indisponible. Réessayez plus tard.', 503)
  }
})

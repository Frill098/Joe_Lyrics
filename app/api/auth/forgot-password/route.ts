import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { validateRequestBody } from '@/lib/validation-utils'
import { createPasswordResetToken } from '@/lib/password-reset'
import { passwordResetEmail, sendEmail } from '@/lib/email'
import { getSiteUrl } from '@/lib/site-url'
import { checkRateLimit, getClientIp, tooManyRequests, RATE_LIMITS } from '@/lib/rate-limit'

const schema = z.object({ email: z.string().trim().toLowerCase().email('Email invalide').max(254) })

// Même réponse que l'email existe ou non : pas d'énumération des comptes
const GENERIC_MESSAGE = 'Si un compte existe avec cette adresse, un email de réinitialisation vient d\'être envoyé.'

// POST /api/auth/forgot-password (PUBLIC)
export async function POST(request: NextRequest) {
  const ipLimit = await checkRateLimit(RATE_LIMITS.forgotPasswordIp, getClientIp(request.headers))
  if (!ipLimit.allowed) return tooManyRequests(ipLimit.retryAfterSeconds)

  const body = await validateRequestBody(request, schema)
  if (body.success === false) return body.response

  // Évite d'inonder une boîte mail, même depuis plusieurs IP
  const emailLimit = await checkRateLimit(RATE_LIMITS.forgotPasswordEmail, body.data.email)
  if (!emailLimit.allowed) return tooManyRequests(emailLimit.retryAfterSeconds)

  try {
    const user = await prisma.utilisateur.findFirst({
      where: { email: { equals: body.data.email, mode: 'insensitive' } },
      select: { id_utilisateur: true, nom: true, email: true },
    })

    if (user) {
      const token = await createPasswordResetToken(prisma, user.id_utilisateur)
      const resetUrl = `${getSiteUrl()}/auth/reset-password?token=${encodeURIComponent(token)}`
      await sendEmail({ to: user.email, ...passwordResetEmail(user.nom, resetUrl) })
    }

    return apiSuccess(null, GENERIC_MESSAGE)
  } catch (error) {
    console.error('Erreur POST /api/auth/forgot-password:', error)
    return apiError('Le service d\'email est momentanément indisponible. Réessayez plus tard.', 503)
  }
}

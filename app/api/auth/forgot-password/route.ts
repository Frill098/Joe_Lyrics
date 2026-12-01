import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { validateRequestBody } from '@/lib/validation-utils'
import { createPasswordResetToken } from '@/lib/password-reset'
import { passwordResetEmail, sendEmail } from '@/lib/email'

const schema = z.object({ email: z.string().trim().toLowerCase().email('Email invalide').max(254) })

// Même réponse que l'email existe ou non : pas d'énumération des comptes
const GENERIC_MESSAGE = 'Si un compte existe avec cette adresse, un email de réinitialisation vient d\'être envoyé.'

function siteUrl(request: NextRequest): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || new URL(request.url).origin).replace(/\/$/, '')
}

// POST /api/auth/forgot-password (PUBLIC)
export async function POST(request: NextRequest) {
  const body = await validateRequestBody(request, schema)
  if (body.success === false) return body.response

  try {
    const user = await prisma.utilisateur.findFirst({
      where: { email: { equals: body.data.email, mode: 'insensitive' } },
      select: { id_utilisateur: true, nom: true, email: true },
    })

    if (user) {
      const token = await createPasswordResetToken(prisma, user.id_utilisateur)
      const resetUrl = `${siteUrl(request)}/auth/reset-password?token=${encodeURIComponent(token)}`
      await sendEmail({ to: user.email, ...passwordResetEmail(user.nom, resetUrl) })
    }

    return apiSuccess(null, GENERIC_MESSAGE)
  } catch (error) {
    console.error('Erreur POST /api/auth/forgot-password:', error)
    return apiError('Le service d\'email est momentanément indisponible. Réessayez plus tard.', 503)
  }
}

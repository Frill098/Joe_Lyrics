import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError, handleApiError } from '@/lib/api-response'
import { validateRequestBody } from '@/lib/validation-utils'
import { consumeEmailVerificationToken } from '@/lib/email-verification'

const schema = z.object({ token: z.string().min(20).max(200) })

// POST /api/auth/verify-email (PUBLIC, jeton requis)
export async function POST(request: NextRequest) {
  const body = await validateRequestBody(request, schema)
  if (body.success === false) return body.response

  try {
    const userId = await consumeEmailVerificationToken(prisma, body.data.token)
    if (!userId) {
      return apiError('Ce lien est invalide ou a expiré. Demandez un nouveau lien depuis votre compte.', 400)
    }
    return apiSuccess(null, 'Adresse email confirmée')
  } catch (error) {
    return handleApiError(error, 'POST /api/auth/verify-email', 'Erreur lors de la confirmation de l\'adresse')
  }
}

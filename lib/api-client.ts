/**
 * Helpers côté navigateur pour lire les réponses de l'API.
 *
 * Format d'erreur de l'API (lib/api-response.ts) :
 *   { error: string, errors?: Record<string, string[]> }
 */

interface ApiErrorBody {
  error?: unknown
  message?: unknown
  errors?: unknown
}

function firstFieldError(errors: unknown): string | undefined {
  if (typeof errors !== 'object' || errors === null) return undefined
  for (const messages of Object.values(errors as Record<string, unknown>)) {
    if (Array.isArray(messages) && typeof messages[0] === 'string') return messages[0]
  }
  return undefined
}

/**
 * Message d'erreur lisible extrait d'un corps de réponse API.
 * Une erreur de validation renvoie le premier message de champ (plus précis que « Données invalides »).
 */
export function apiErrorMessage(body: unknown): string | undefined {
  if (typeof body !== 'object' || body === null) return undefined
  const { error, message, errors } = body as ApiErrorBody
  const fieldError = firstFieldError(errors)
  if (fieldError) return fieldError
  if (typeof error === 'string' && error) return error
  if (typeof message === 'string' && message) return message
  return undefined
}

/** Lit le JSON d'une réponse sans lever d'exception si le corps est vide ou invalide */
export async function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null)
}

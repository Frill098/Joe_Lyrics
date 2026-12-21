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

/** Erreur levée par apiFetch : porte le vrai message du serveur et le statut HTTP */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors?: Record<string, string[]>

  constructor(message: string, status: number, fieldErrors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

const NETWORK_ERROR_MESSAGE = 'Impossible de joindre le serveur. Vérifiez votre connexion.'

/**
 * fetch + lecture JSON : renvoie le corps `{ data, message? }` ou lève une ApiError
 * avec le message réel de l'API (ex. « Ce slug est déjà utilisé »).
 */
export async function apiFetch<T = unknown>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{ data: T; message?: string }> {
  let response: Response
  try {
    response = await fetch(input, init)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0)
  }

  const body = await readJson(response)
  if (!response.ok) {
    const errors = (body as ApiErrorBody | null)?.errors
    throw new ApiError(
      apiErrorMessage(body) ?? `Erreur ${response.status}`,
      response.status,
      typeof errors === 'object' && errors !== null && !Array.isArray(errors) ? (errors as Record<string, string[]>) : undefined
    )
  }
  return (body ?? { data: null }) as { data: T; message?: string }
}

/** Message affichable pour n'importe quelle erreur attrapée (ApiError, Error, autre) */
export function getApiError(error: unknown, fallback = 'Une erreur est survenue'): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

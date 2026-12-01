import { NextResponse } from 'next/server'

/**
 * Format unique des réponses de l'API :
 *   succès : { data, message? }
 *   erreur : { error: string, errors?: { champ: [messages] } }
 * Côté navigateur, lire via lib/api-client.ts (apiFetch / apiErrorMessage).
 */
export interface ApiSuccessBody<T> {
  data: T
  message?: string
}

export interface ApiErrorBody {
  error: string
  errors?: Record<string, string[]>
}

export function apiSuccess<T>(data: T, message?: string, status: number = 200) {
  const body: ApiSuccessBody<T> = message ? { data, message } : { data }
  return NextResponse.json(body, { status })
}

export function apiError(message: string, status: number = 500, errors?: Record<string, string[]>) {
  const body: ApiErrorBody = errors ? { error: message, errors } : { error: message }
  return NextResponse.json(body, { status })
}

/**
 * Erreur inattendue : le détail va dans les logs serveur, le client reçoit un message générique.
 * Les erreurs « métier » (message sûr à afficher) se traitent avant, dans la route.
 */
export function handleApiError(error: unknown, context: string, publicMessage: string, status: number = 500) {
  console.error(`Erreur ${context}:`, error)
  return apiError(publicMessage, status)
}

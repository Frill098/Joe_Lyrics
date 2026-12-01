/**
 * Protection CSRF complémentaire (SEC-19) : une requête qui modifie des données
 * doit venir du site lui-même. Sans dépendance Node : utilisable dans le middleware.
 */

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

interface OriginCheckInput {
  method: string
  /** En-tête Origin (null si absent) */
  origin: string | null
  /** Hôte qui reçoit la requête (avec le port éventuel) */
  host: string
  /** Origines supplémentaires acceptées (ex. URL publique du site) */
  allowedOrigins?: readonly string[]
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).host
  } catch {
    return null
  }
}

/** Vrai si la requête modifie des données et vient d'un autre site */
export function isCrossOriginMutation({ method, origin, host, allowedOrigins = [] }: OriginCheckInput): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) return false
  // Pas d'en-tête Origin : client non navigateur (curl, serveur). Il n'a pas les cookies
  // de la victime ; l'authentification de la route s'applique normalement.
  if (origin === null) return false

  const originHost = hostOf(origin)
  if (!originHost) return true // « null » (iframe sandbox, fichier local) ou valeur illisible

  const accepted = new Set([host, ...allowedOrigins.map(hostOf).filter((h): h is string => h !== null)])
  return !accepted.has(originHost)
}

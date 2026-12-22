/**
 * Lecture sûre du stockage navigateur (BUG-14b / BUG-25).
 *
 * Le stockage est une entrée non fiable : il peut être bloqué (navigation privée stricte,
 * où `localStorage` lève à l'accès), vidé, ou contenir une valeur écrite par une version
 * précédente du site. Toute lecture est donc protégée et validée.
 */

export type Theme = 'dark' | 'light'

const THEMES: readonly Theme[] = ['dark', 'light']

/** Analyse un JSON sans jamais lever : renvoie null si le contenu est absent ou corrompu */
export function safeJsonParse(raw: string | null): unknown {
  if (!raw) return null
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return null
  }
}

/** Thème stocké, ou null si la valeur est absente ou inconnue (jamais une valeur inventée) */
export function readStoredTheme(raw: string | null | undefined): Theme | null {
  return THEMES.includes(raw as Theme) ? (raw as Theme) : null
}

/** Lecture d'une clé du stockage ; null si le stockage est indisponible */
export function readStorageKey(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    // Navigation privée stricte ou cookies bloqués : on se rabat sur les valeurs par défaut
    return null
  }
}

/** Écriture d'une clé ; silencieuse si le stockage est indisponible ou plein */
export function writeStorageKey(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Quota dépassé ou stockage bloqué : la préférence n'est pas conservée, sans incident
  }
}

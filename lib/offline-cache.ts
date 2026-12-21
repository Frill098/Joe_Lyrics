/**
 * Règles de cache hors ligne (Lot 6, UI-26 / UI-27).
 *
 * Logique pure, sans API navigateur : le service worker (public/sw.js) et les tests
 * s'appuient sur les mêmes décisions. Le service worker ne doit contenir aucune règle
 * qui ne soit pas décidée ici.
 */

/** Version des caches : changer cette valeur met au rebut les anciens caches à l'activation */
export const CACHE_VERSION = 'v1'

export const CACHE_NAMES = {
  /** Coquille de l'app et ressources statiques (JS, CSS, polices) */
  shell: `joelyrics-shell-${CACHE_VERSION}`,
  /** Paroles des favoris (réponses JSON de l'API publique) */
  lyrics: `joelyrics-paroles-${CACHE_VERSION}`,
  /** Pochettes des favoris */
  images: `joelyrics-images-${CACHE_VERSION}`,
} as const

export type CacheName = (typeof CACHE_NAMES)[keyof typeof CACHE_NAMES]

/** Page servie quand la navigation échoue et que la page demandée n'est pas en cache */
export const OFFLINE_PAGE = '/hors-ligne'

/** Nombre maximum de pochettes conservées (évite que le stockage grandisse sans fin) */
export const MAX_CACHED_IMAGES = 120

/** Un cache nous appartient-il ? (sert au ménage des versions précédentes) */
export function isOwnCache(name: string): boolean {
  return name.startsWith('joelyrics-')
}

/** Caches à supprimer à l'activation : les nôtres, mais d'une version antérieure */
export function staleCaches(existing: readonly string[]): string[] {
  const current = new Set<string>(Object.values(CACHE_NAMES))
  return existing.filter(name => isOwnCache(name) && !current.has(name))
}

export type RequestStrategy =
  /** Réseau d'abord, cache en secours : contenu frais tant qu'il y a du réseau */
  | 'network-first'
  /** Cache d'abord : fichiers au nom versionné, immuables */
  | 'cache-first'
  /** Pas de cache : authentifié, personnel ou en écriture */
  | 'network-only'

interface RouteDescription {
  method: string
  /** Chemin seul, sans le domaine ni la chaîne de requête */
  pathname: string
  /** La requête vise-t-elle notre propre domaine ? */
  sameOrigin: boolean
  /** Navigation (l'utilisateur ouvre une page) plutôt que sous-ressource */
  isNavigation: boolean
}

/** Routes d'API jamais mises en cache : personnelles, authentifiées ou sensibles */
const NEVER_CACHED_API = [
  '/api/auth',
  '/api/favoris',
  '/api/notifications',
  '/api/historique',
  '/api/utilisateurs',
  '/api/playlists',
  '/api/commentaires',
  '/api/ecoutes',
  '/api/parametres',
  '/api/uploads',
  '/api/recommendations',
  '/api/stats',
  '/api/abonnements',
]

/** La route est-elle explicitement protégée du cache (donnée personnelle ou authentifiée) ? */
export function isNeverCachedApi(pathname: string): boolean {
  return NEVER_CACHED_API.some(prefix => pathname.startsWith(prefix))
}

/** Réponse JSON d'une chanson publique : c'est ce qui porte les paroles d'un favori */
export function isLyricsRequest(pathname: string): boolean {
  return /^\/api\/chansons\/[^/]+$/.test(pathname)
}

/** Pochette d'album ou image de chanson */
export function isImageRequest(pathname: string): boolean {
  return /\.(avif|webp|png|jpe?g|gif|svg)$/i.test(pathname) || pathname.startsWith('/_next/image')
}

/** Fichier au nom versionné par la compilation : son contenu ne change jamais */
export function isImmutableAsset(pathname: string): boolean {
  return pathname.startsWith('/_next/static/')
}

/** Stratégie de cache d'une requête, ou null si le service worker ne doit pas s'en mêler */
export function strategyFor(request: RouteDescription): RequestStrategy | null {
  // Seules les lectures sont mises en cache ; une écriture doit toujours atteindre le serveur.
  if (request.method !== 'GET') return 'network-only'
  // Les domaines tiers (YouTube, Supabase…) gardent leur propre comportement.
  if (!request.sameOrigin) return null

  const { pathname } = request

  if (pathname.startsWith('/api/')) {
    if (isNeverCachedApi(pathname)) return 'network-only'
    if (isLyricsRequest(pathname)) return 'network-first'
    return 'network-only'
  }

  // Les icônes de l'app sont fabriquées à la demande : inutile de les refaire à chaque fois.
  if (pathname.startsWith('/pwa-icon/')) return 'cache-first'
  if (isImmutableAsset(pathname)) return 'cache-first'
  if (isImageRequest(pathname)) return 'cache-first'
  if (request.isNavigation) return 'network-first'

  return 'network-first'
}

/** Cache où ranger une requête, selon sa nature */
export function cacheNameFor(request: RouteDescription): CacheName | null {
  const strategy = strategyFor(request)
  if (strategy === null || strategy === 'network-only') return null
  if (isLyricsRequest(request.pathname)) return CACHE_NAMES.lyrics
  if (isImageRequest(request.pathname)) return CACHE_NAMES.images
  return CACHE_NAMES.shell
}

/** Seules les réponses complètes et réussies sont mises en cache (pas de 206, pas d'erreur) */
export function isCacheableResponse(response: { ok: boolean; status: number; type?: string }): boolean {
  if (response.type === 'opaque') return false
  return response.ok && response.status === 200
}

/** Entrées à retirer quand un cache dépasse sa taille : les plus anciennes d'abord */
export function overflowKeys(keys: readonly string[], max: number): string[] {
  return keys.length <= max ? [] : keys.slice(0, keys.length - max)
}

/** Adresse de l'API qui porte les paroles d'une chanson (clé de cache hors ligne) */
export function lyricsUrlForSlug(slug: string): string {
  return `/api/chansons/${encodeURIComponent(slug)}`
}

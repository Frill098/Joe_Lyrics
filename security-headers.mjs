// En-têtes de sécurité HTTP (SEC-08), utilisés par next.config.mjs.
// Module ES : importé par next.config.mjs et testé par Vitest.

// Recette : la CSP est en observation (Report-Only). Les violations apparaissent dans la
// console du navigateur sans rien bloquer. Passer à false au Lot 10, après la recette.
const CSP_REPORT_ONLY = true

const YOUTUBE_ORIGINS = ['https://www.youtube.com', 'https://www.youtube-nocookie.com']

/**
 * @param {{ isDev: boolean }} options
 * @returns {string}
 */
export function buildContentSecurityPolicy({ isDev }) {
  const directives = {
    'default-src': ["'self'"],
    // Next.js injecte des scripts en ligne (pas de nonce pour l'instant) ; le lecteur charge l'API YouTube
    'script-src': ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : []), 'https://www.youtube.com', 'https://s.ytimg.com'],
    'style-src': ["'self'", "'unsafe-inline'"],
    // Pochettes Supabase, miniatures YouTube, images des actualités (hôtes variés)
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'font-src': ["'self'", 'data:'],
    'frame-src': YOUTUBE_ORIGINS,
    'connect-src': ["'self'", ...(isDev ? ['ws:'] : [])],
    'media-src': ["'self'"],
    // Service worker du mode hors ligne (public/sw.js), servi par notre domaine
    'worker-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ')
}

/**
 * @param {{ isDev: boolean }} options
 * @returns {{ key: string, value: string }[]}
 */
export function buildSecurityHeaders({ isDev }) {
  return [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    // Interdit l'affichage du site dans une iframe (clickjacking)
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
    {
      key: CSP_REPORT_ONLY ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
      value: buildContentSecurityPolicy({ isDev }),
    },
    ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
  ]
}


/**
 * Domaines d'images autorisés pour next/image (SEC-21) : uniquement le projet Supabase
 * (déduit de NEXT_PUBLIC_SUPABASE_URL, pas « **.supabase.co ») et les miniatures YouTube.
 * @param {{ supabaseUrl: string | undefined, isDev: boolean }} options
 * @returns {{ protocol: 'http' | 'https', hostname: string, pathname?: string }[]}
 */
export function buildImageRemotePatterns({ supabaseUrl, isDev }) {
  /** @type {{ protocol: 'http' | 'https', hostname: string, pathname?: string }[]} */
  const patterns = [{ protocol: 'https', hostname: 'i.ytimg.com' }]
  if (supabaseUrl) {
    try {
      patterns.push({ protocol: 'https', hostname: new URL(supabaseUrl).hostname, pathname: '/storage/v1/object/public/**' })
    } catch {
      throw new Error('NEXT_PUBLIC_SUPABASE_URL est invalide : impossible de configurer les images')
    }
  }
  if (isDev) patterns.push({ protocol: 'http', hostname: 'localhost' })
  return patterns
}

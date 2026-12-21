import { describe, it, expect } from 'vitest'
import {
  CACHE_NAMES,
  OFFLINE_PAGE,
  MAX_CACHED_IMAGES,
  staleCaches,
  isOwnCache,
  strategyFor,
  cacheNameFor,
  isLyricsRequest,
  isNeverCachedApi,
  isImageRequest,
  isImmutableAsset,
  isCacheableResponse,
  overflowKeys,
  lyricsUrlForSlug,
} from '@/lib/offline-cache'

/** Requête de référence : lecture d'une page de notre domaine */
function req(overrides: Partial<Parameters<typeof strategyFor>[0]> = {}) {
  return { method: 'GET', pathname: '/', sameOrigin: true, isNavigation: false, ...overrides }
}

describe('stratégie de cache (UI-26)', () => {
  it('une écriture atteint toujours le serveur', () => {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      expect(strategyFor(req({ method, pathname: '/api/favoris' }))).toBe('network-only')
    }
  })

  it('les domaines tiers ne sont pas touchés', () => {
    expect(strategyFor(req({ pathname: '/watch', sameOrigin: false }))).toBeNull()
  })

  it('les fichiers de compilation sont servis depuis le cache', () => {
    expect(strategyFor(req({ pathname: '/_next/static/chunks/main-abc123.js' }))).toBe('cache-first')
  })

  it('une page se charge du réseau quand il y en a, du cache sinon', () => {
    expect(strategyFor(req({ pathname: '/chansons/mon-chant', isNavigation: true }))).toBe('network-first')
  })

  it('les paroles d’une chanson sont rafraîchies puis gardées hors ligne', () => {
    expect(strategyFor(req({ pathname: '/api/chansons/mon-chant' }))).toBe('network-first')
  })

  it('les icônes de l’app sont gardées (fabriquées à la demande)', () => {
    expect(strategyFor(req({ pathname: '/pwa-icon/192' }))).toBe('cache-first')
  })
})

describe('données personnelles jamais mises en cache (UI-26)', () => {
  const privees = [
    '/api/auth/session',
    '/api/favoris',
    '/api/notifications',
    '/api/historique',
    '/api/utilisateurs/12',
    '/api/playlists/3',
    '/api/commentaires',
    '/api/ecoutes',
    '/api/parametres/theme',
    '/api/uploads',
    '/api/recommendations',
    '/api/stats',
    '/api/abonnements',
  ]

  it.each(privees)('« %s » va toujours au serveur', pathname => {
    expect(strategyFor(req({ pathname }))).toBe('network-only')
    expect(cacheNameFor(req({ pathname }))).toBeNull()
  })

  // Sans cette vérification, retirer une route de la liste passerait inaperçu : elle resterait
  // « network-only » par le défaut des routes d'API inconnues. On exige une protection nommée.
  it.each(privees)('« %s » est protégée explicitement, pas par le défaut', pathname => {
    expect(isNeverCachedApi(pathname)).toBe(true)
  })

  it('une route d’API inconnue n’est pas mise en cache par défaut', () => {
    expect(strategyFor(req({ pathname: '/api/quelque-chose-de-nouveau' }))).toBe('network-only')
  })

  it('la liste des chansons n’est pas confondue avec le détail d’une chanson', () => {
    expect(isLyricsRequest('/api/chansons')).toBe(false)
    expect(isLyricsRequest('/api/chansons/mon-chant')).toBe(true)
    expect(isLyricsRequest('/api/chansons/mon-chant/commentaires')).toBe(false)
  })
})

describe('rangement dans les caches (UI-27)', () => {
  it('les paroles vont dans le cache des paroles', () => {
    expect(cacheNameFor(req({ pathname: '/api/chansons/mon-chant' }))).toBe(CACHE_NAMES.lyrics)
  })

  it('les pochettes vont dans le cache des images', () => {
    expect(cacheNameFor(req({ pathname: '/uploads/pochette.webp' }))).toBe(CACHE_NAMES.images)
    expect(cacheNameFor(req({ pathname: '/_next/image', isNavigation: false }))).toBe(CACHE_NAMES.images)
  })

  it('le reste va dans la coquille', () => {
    expect(cacheNameFor(req({ pathname: '/bibliotheque', isNavigation: true }))).toBe(CACHE_NAMES.shell)
  })
})

describe('reconnaissance des ressources (UI-26)', () => {
  it.each(['/a.png', '/b.JPG', '/c.jpeg', '/d.webp', '/e.avif', '/f.svg', '/_next/image'])(
    '« %s » est une image',
    pathname => expect(isImageRequest(pathname)).toBe(true)
  )

  it('une page n’est pas une image', () => {
    expect(isImageRequest('/chansons/mon-chant')).toBe(false)
  })

  it('seuls les fichiers de compilation sont immuables', () => {
    expect(isImmutableAsset('/_next/static/css/a.css')).toBe(true)
    expect(isImmutableAsset('/uploads/a.css')).toBe(false)
  })
})

describe('mise au rebut des anciennes versions (UI-26)', () => {
  it('supprime nos caches d’une version précédente, garde ceux de la version courante', () => {
    const existing = [...Object.values(CACHE_NAMES), 'joelyrics-shell-v0', 'cache-d-un-autre-site']
    expect(staleCaches(existing)).toEqual(['joelyrics-shell-v0'])
  })

  it('ne touche jamais au cache d’un autre site', () => {
    expect(isOwnCache('cache-d-un-autre-site')).toBe(false)
    expect(isOwnCache(CACHE_NAMES.shell)).toBe(true)
  })
})

describe('réponses mises en cache (UI-26)', () => {
  it('garde une réponse complète et réussie', () => {
    expect(isCacheableResponse({ ok: true, status: 200, type: 'basic' })).toBe(true)
  })

  it('refuse une erreur, une réponse partielle ou opaque', () => {
    expect(isCacheableResponse({ ok: false, status: 404 })).toBe(false)
    expect(isCacheableResponse({ ok: false, status: 500 })).toBe(false)
    expect(isCacheableResponse({ ok: true, status: 206 })).toBe(false)
    expect(isCacheableResponse({ ok: true, status: 200, type: 'opaque' })).toBe(false)
  })
})

describe('limite de stockage des pochettes (UI-27)', () => {
  it('ne retire rien tant que la limite n’est pas atteinte', () => {
    expect(overflowKeys(['a', 'b'], 5)).toEqual([])
    expect(overflowKeys(['a', 'b', 'c'], 3)).toEqual([])
  })

  it('retire les plus anciennes au-delà de la limite', () => {
    expect(overflowKeys(['a', 'b', 'c', 'd'], 2)).toEqual(['a', 'b'])
  })

  it('la limite reste raisonnable pour un téléphone', () => {
    expect(MAX_CACHED_IMAGES).toBeGreaterThan(0)
    expect(MAX_CACHED_IMAGES).toBeLessThanOrEqual(300)
  })
})

describe('adresse des paroles hors ligne (UI-27)', () => {
  it('reprend le slug de la chanson', () => {
    expect(lyricsUrlForSlug('mon-chant')).toBe('/api/chansons/mon-chant')
  })

  it('échappe un slug inattendu (pas d’injection dans l’adresse)', () => {
    expect(lyricsUrlForSlug('a/b?c=1')).toBe('/api/chansons/a%2Fb%3Fc%3D1')
  })

  it('la page de secours est une page du site', () => {
    expect(OFFLINE_PAGE.startsWith('/')).toBe(true)
  })
})

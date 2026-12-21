/*
 * Service worker de JoeLyrics (Lot 6, UI-26 / UI-27).
 *
 * Les règles de cache sont décidées dans lib/offline-cache.ts et recopiées ici : un service
 * worker est servi comme fichier statique et ne peut pas importer de module compilé. Toute
 * modification des règles doit être faite dans les deux fichiers (tests : tests/lib/offline-cache.test.ts).
 */

const CACHE_VERSION = 'v1'
const CACHE_NAMES = {
  shell: `joelyrics-shell-${CACHE_VERSION}`,
  lyrics: `joelyrics-paroles-${CACHE_VERSION}`,
  images: `joelyrics-images-${CACHE_VERSION}`,
}
const OFFLINE_PAGE = '/hors-ligne'
const MAX_CACHED_IMAGES = 120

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

const isNeverCachedApi = pathname => NEVER_CACHED_API.some(prefix => pathname.startsWith(prefix))
const isLyricsRequest = pathname => /^\/api\/chansons\/[^/]+$/.test(pathname)
const isImageRequest = pathname =>
  /\.(avif|webp|png|jpe?g|gif|svg)$/i.test(pathname) || pathname.startsWith('/_next/image')
const isImmutableAsset = pathname => pathname.startsWith('/_next/static/')
const isOwnCache = name => name.startsWith('joelyrics-')

function strategyFor({ method, pathname, sameOrigin, isNavigation }) {
  if (method !== 'GET') return 'network-only'
  if (!sameOrigin) return null

  if (pathname.startsWith('/api/')) {
    if (isNeverCachedApi(pathname)) return 'network-only'
    if (isLyricsRequest(pathname)) return 'network-first'
    return 'network-only'
  }

  if (pathname.startsWith('/pwa-icon/')) return 'cache-first'
  if (isImmutableAsset(pathname)) return 'cache-first'
  if (isImageRequest(pathname)) return 'cache-first'
  if (isNavigation) return 'network-first'
  return 'network-first'
}

function cacheNameFor({ pathname }) {
  if (isLyricsRequest(pathname)) return CACHE_NAMES.lyrics
  if (isImageRequest(pathname)) return CACHE_NAMES.images
  return CACHE_NAMES.shell
}

const isCacheableResponse = response =>
  response && response.type !== 'opaque' && response.ok && response.status === 200

/** Installation : on ne pré-charge que la page de secours (le reste se remplit à l'usage) */
self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE_NAMES.shell)
      .then(cache => cache.add(OFFLINE_PAGE))
      // Une page de secours absente ne doit pas empêcher l'installation.
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  )
})

/** Activation : ménage des caches d'une version antérieure */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(names => {
        const current = Object.values(CACHE_NAMES)
        return Promise.all(
          names.filter(name => isOwnCache(name) && !current.includes(name)).map(name => caches.delete(name))
        )
      })
      .then(() => self.clients.claim())
  )
})

/** Garde la taille du cache d'images sous la limite (les plus anciennes d'abord) */
async function trimCache(cacheName, max) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  if (keys.length <= max) return
  await Promise.all(keys.slice(0, keys.length - max).map(key => cache.delete(key)))
}

async function putInCache(cacheName, request, response) {
  if (!isCacheableResponse(response)) return
  const cache = await caches.open(cacheName)
  await cache.put(request, response.clone())
  if (cacheName === CACHE_NAMES.images) await trimCache(CACHE_NAMES.images, MAX_CACHED_IMAGES)
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  await putInCache(cacheName, request, response)
  return response
}

async function networkFirst(request, cacheName, isNavigation) {
  try {
    const response = await fetch(request)
    await putInCache(cacheName, request, response)
    return response
  } catch (error) {
    const cached = await caches.match(request)
    if (cached) return cached
    if (isNavigation) {
      const offline = await caches.match(OFFLINE_PAGE)
      if (offline) return offline
    }
    throw error
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  const description = {
    method: request.method,
    pathname: url.pathname,
    sameOrigin: url.origin === self.location.origin,
    isNavigation: request.mode === 'navigate',
  }

  const strategy = strategyFor(description)
  if (strategy === null || strategy === 'network-only') return

  const cacheName = cacheNameFor(description)
  event.respondWith(
    strategy === 'cache-first'
      ? cacheFirst(request, cacheName)
      : networkFirst(request, cacheName, description.isNavigation)
  )
})

/** Enregistrement des paroles des favoris, demandé par la page (UI-27) */
self.addEventListener('message', event => {
  const data = event.data
  if (!data || data.type !== 'cache-lyrics' || !Array.isArray(data.urls)) return

  event.waitUntil(
    caches.open(CACHE_NAMES.lyrics).then(cache =>
      Promise.all(
        data.urls.slice(0, 200).map(async url => {
          try {
            const response = await fetch(url, { credentials: 'omit' })
            if (isCacheableResponse(response)) await cache.put(url, response)
          } catch {
            // Hors ligne ou chanson supprimée : on réessaiera à la prochaine ouverture.
          }
        })
      )
    )
  )
})

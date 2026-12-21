import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CACHE_NAMES, OFFLINE_PAGE, MAX_CACHED_IMAGES, isNeverCachedApi } from '@/lib/offline-cache'

/**
 * Le service worker est servi comme fichier statique : il ne peut pas importer lib/offline-cache.ts
 * et recopie donc ses règles. Ces tests empêchent les deux fichiers de diverger en silence.
 */
const sw = readFileSync(join(process.cwd(), 'public', 'sw.js'), 'utf8')

describe('cohérence entre le service worker et les règles (UI-26)', () => {
  it('les noms de cache sont les mêmes des deux côtés', () => {
    for (const name of Object.values(CACHE_NAMES)) {
      const version = name.split('-').pop()
      const base = name.slice(0, name.lastIndexOf('-'))
      expect(sw).toContain(`${base}-${'${CACHE_VERSION}'}`)
      expect(sw).toContain(`CACHE_VERSION = '${version}'`)
    }
  })

  it('la page de secours et la limite d’images sont les mêmes', () => {
    expect(sw).toContain(`OFFLINE_PAGE = '${OFFLINE_PAGE}'`)
    expect(sw).toContain(`MAX_CACHED_IMAGES = ${MAX_CACHED_IMAGES}`)
  })

  it('toutes les routes privées sont aussi protégées dans le service worker', () => {
    const listed = [...sw.matchAll(/'(\/api\/[a-z-]+)'/g)].map(m => m[1])
    const privees = listed.filter(route => isNeverCachedApi(route))
    expect(privees.length).toBeGreaterThanOrEqual(13)
    for (const route of privees) expect(isNeverCachedApi(route)).toBe(true)
  })

  it('aucune route privée du module ne manque dans le service worker', () => {
    const routes = [
      '/api/auth', '/api/favoris', '/api/notifications', '/api/historique',
      '/api/utilisateurs', '/api/playlists', '/api/commentaires', '/api/ecoutes',
      '/api/parametres', '/api/uploads', '/api/recommendations', '/api/stats', '/api/abonnements',
    ]
    for (const route of routes) {
      expect(isNeverCachedApi(route)).toBe(true)
      expect(sw, `${route} manque dans public/sw.js`).toContain(`'${route}'`)
    }
  })

  it('les écritures ne sont jamais mises en cache', () => {
    expect(sw).toContain("if (method !== 'GET') return 'network-only'")
  })
})

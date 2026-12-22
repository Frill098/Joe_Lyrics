import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const code = readFileSync(join(process.cwd(), 'components/notifications/NotificationBell.tsx'), 'utf8')

/**
 * BUG-20 : l'intervalle dépendait de l'objet `session`, dont la référence change à chaque
 * rafraîchissement de session — l'intervalle était détruit puis recréé, et une requête
 * partait à chaque fois. Il tournait aussi en continu sur un onglet caché.
 */
describe('intervalle des notifications (BUG-20)', () => {
  it('l’effet dépend de l’identifiant, pas de l’objet session', () => {
    expect(code).not.toMatch(/\}, \[session\]\)/)
    expect(code).toMatch(/session\?\.user\?\.id/)
  })

  it('l’intervalle est de 60 s', () => {
    expect(code).toMatch(/NOTIFICATIONS_INTERVAL_MS\s*=\s*60_?000/)
  })

  it('le rafraîchissement est suspendu quand l’onglet est caché', () => {
    expect(code).toContain('visibilitychange')
    expect(code).toContain('document.hidden')
  })

  it('les écouteurs et l’intervalle sont nettoyés', () => {
    expect(code).toContain('clearInterval')
    expect(code).toContain('removeEventListener')
  })

  it('les réponses obsolètes sont ignorées (BUG-22)', () => {
    expect(code).toContain('AbortController')
  })
})

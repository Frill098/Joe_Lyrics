import { describe, it, expect, vi } from 'vitest'

vi.mock('next-auth/jwt', () => ({ getToken: vi.fn(async () => null) }))

import { config } from '@/middleware'
import { OFFLINE_PAGE } from '@/lib/offline-cache'

/**
 * Le service worker et sa page de secours doivent rester accessibles sans authentification :
 * un middleware qui les intercepterait casserait le mode hors ligne sans qu'aucun autre test
 * ne le signale (ils ne sont demandés que par le navigateur, hors ligne).
 */
// « /dashboard/:path* » couvre /dashboard et tout ce qui est dessous (comportement de Next).
const matcherCouvre = (pathname: string) =>
  (config.matcher as string[]).some(pattern => {
    const base = pattern.replace('/:path*', '')
    return pattern.includes(':path*')
      ? pathname === base || pathname.startsWith(`${base}/`)
      : pathname === pattern
  })

describe('accessibilité du mode hors ligne (UI-26)', () => {
  it('le service worker n’est pas intercepté par le middleware', () => {
    expect(matcherCouvre('/sw.js')).toBe(false)
  })

  it('la page de secours n’exige pas d’être connecté', () => {
    expect(matcherCouvre(OFFLINE_PAGE)).toBe(false)
  })

  it('les icônes et le manifeste restent accessibles', () => {
    expect(matcherCouvre('/manifest.webmanifest')).toBe(false)
    expect(matcherCouvre('/pwa-icon/192')).toBe(false)
  })

  it('le test détecte bien ce qu’il doit détecter (les pages protégées le sont)', () => {
    expect(matcherCouvre('/dashboard')).toBe(true)
    expect(matcherCouvre('/api/favoris')).toBe(true)
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { isCrossOriginMutation } from '@/lib/origin-check'

const { getToken } = vi.hoisted(() => ({ getToken: vi.fn() }))
vi.mock('next-auth/jwt', () => ({ getToken: (...args: unknown[]) => getToken(...args) }))

import { middleware, config } from '@/middleware'

describe('isCrossOriginMutation (SEC-19)', () => {
  const host = 'joelyrics.bj'

  it('les lectures (GET, HEAD, OPTIONS) ne sont jamais bloquées', () => {
    for (const method of ['GET', 'HEAD', 'OPTIONS']) {
      expect(isCrossOriginMutation({ method, origin: 'https://evil.example', host })).toBe(false)
    }
  })

  it('bloque une mutation venant d’un autre site', () => {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      expect(isCrossOriginMutation({ method, origin: 'https://evil.example', host })).toBe(true)
    }
  })

  it('autorise le même site, y compris avec un port', () => {
    expect(isCrossOriginMutation({ method: 'POST', origin: 'https://joelyrics.bj', host })).toBe(false)
    expect(isCrossOriginMutation({ method: 'POST', origin: 'http://localhost:3000', host: 'localhost:3000' })).toBe(false)
  })

  it('ne se laisse pas tromper par un sous-domaine ou un suffixe', () => {
    expect(isCrossOriginMutation({ method: 'POST', origin: 'https://joelyrics.bj.evil.example', host })).toBe(true)
    expect(isCrossOriginMutation({ method: 'POST', origin: 'https://evil-joelyrics.bj', host })).toBe(true)
  })

  it('autorise les domaines supplémentaires déclarés (URL publique du site)', () => {
    expect(isCrossOriginMutation({ method: 'POST', origin: 'https://www.joelyrics.bj', host, allowedOrigins: ['https://www.joelyrics.bj'] })).toBe(false)
  })

  it('« null » ou une origine illisible est refusée', () => {
    expect(isCrossOriginMutation({ method: 'POST', origin: 'null', host })).toBe(true)
    expect(isCrossOriginMutation({ method: 'POST', origin: '::::', host })).toBe(true)
  })

  it('sans en-tête Origin (client non navigateur) : autorisé, l’authentification s’applique ensuite', () => {
    expect(isCrossOriginMutation({ method: 'POST', origin: null, host })).toBe(false)
  })
})

describe('middleware sur /api', () => {
  beforeEach(() => getToken.mockReset())

  it('couvre les routes API', () => {
    expect(config.matcher).toContain('/api/:path*')
  })

  it('POST cross-site → 403 JSON, sans lire de jeton', async () => {
    const res = await middleware(
      new NextRequest('http://localhost:3000/api/commentaires', { method: 'POST', headers: { origin: 'https://evil.example' } })
    )
    expect(res.status).toBe(403)
    expect((await res.json()).error).toMatch(/Origine/)
    expect(getToken).not.toHaveBeenCalled()
  })

  it('POST même origine → laissé passer', async () => {
    const res = await middleware(
      new NextRequest('http://localhost:3000/api/commentaires', { method: 'POST', headers: { origin: 'http://localhost:3000' } })
    )
    expect(res.status).toBe(200)
    expect(res.headers.get('location')).toBeNull()
  })
})

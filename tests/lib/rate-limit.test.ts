import { describe, it, expect, beforeEach } from 'vitest'
import { createMemoryStore, checkRateLimit, getClientIp, tooManyRequests, type RateLimitRule } from '@/lib/rate-limit'

const rule: RateLimitRule = { prefix: 'test', limit: 3, windowSeconds: 60 }

describe('limiteur en mémoire (fenêtre glissante)', () => {
  let now = 0
  let store = createMemoryStore(() => now)

  beforeEach(() => {
    now = 1_000_000
    store = createMemoryStore(() => now)
  })

  it('autorise jusqu’à la limite puis bloque avec un délai d’attente', async () => {
    for (let i = 0; i < 3; i++) expect((await checkRateLimit(rule, 'ip-1', store)).allowed).toBe(true)
    const blocked = await checkRateLimit(rule, 'ip-1', store)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBe(60)
  })

  it('les identifiants sont indépendants', async () => {
    for (let i = 0; i < 3; i++) await checkRateLimit(rule, 'ip-1', store)
    expect((await checkRateLimit(rule, 'ip-2', store)).allowed).toBe(true)
  })

  it('les règles (préfixes) sont indépendantes', async () => {
    for (let i = 0; i < 3; i++) await checkRateLimit(rule, 'ip-1', store)
    expect((await checkRateLimit({ ...rule, prefix: 'autre' }, 'ip-1', store)).allowed).toBe(true)
  })

  it('la fenêtre glisse : une tentative ancienne libère une place', async () => {
    await checkRateLimit(rule, 'ip-1', store)
    now += 30_000
    await checkRateLimit(rule, 'ip-1', store)
    await checkRateLimit(rule, 'ip-1', store)
    expect((await checkRateLimit(rule, 'ip-1', store)).allowed).toBe(false)
    now += 30_001 // la première tentative sort de la fenêtre
    expect((await checkRateLimit(rule, 'ip-1', store)).allowed).toBe(true)
  })

  it('l’identifiant est insensible à la casse (emails)', async () => {
    for (let i = 0; i < 3; i++) await checkRateLimit(rule, 'Jean@Mail.com', store)
    expect((await checkRateLimit(rule, 'jean@mail.com', store)).allowed).toBe(false)
  })
})

describe('getClientIp', () => {
  it('prend la première adresse de x-forwarded-for', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' }))).toBe('203.0.113.5')
  })
  it('accepte l’objet d’en-têtes de NextAuth et x-real-ip', () => {
    expect(getClientIp({ 'x-real-ip': '198.51.100.7' })).toBe('198.51.100.7')
  })
  it('repli « inconnue » sans en-tête', () => {
    expect(getClientIp(new Headers())).toBe('inconnue')
  })
})

describe('tooManyRequests', () => {
  it('répond 429 en français avec Retry-After', async () => {
    const res = tooManyRequests(120)
    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('120')
    expect((await res.json()).error).toMatch(/Trop de tentatives.*2 min/)
  })
})

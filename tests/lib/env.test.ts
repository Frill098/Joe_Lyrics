import { describe, it, expect, vi, afterEach } from 'vitest'
import { parseEnv } from '@/lib/env'
import { getSiteUrl } from '@/lib/site-url'

const base = {
  NODE_ENV: 'development',
  // DB-01 : les deux sont obligatoires (pooler pour l'app, direct pour les migrations)
  DATABASE_URL: 'postgresql://u:p@localhost:6543/db?pgbouncer=true',
  DIRECT_URL: 'postgresql://u:p@localhost:5432/db',
  NEXTAUTH_SECRET: 'x'.repeat(32),
  NEXTAUTH_URL: 'http://localhost:3000',
  NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
  SUPABASE_SERVICE_ROLE_KEY: 'service',
}

const production = {
  ...base,
  NODE_ENV: 'production',
  NEXT_PUBLIC_SITE_URL: 'https://joelyrics.bj',
  RESEND_API_KEY: 're_123',
  EMAIL_FROM: 'JoeLyrics <no-reply@joelyrics.bj>',
  UPSTASH_REDIS_REST_URL: 'https://eu1-x.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'token',
}

describe('parseEnv (OPS-06)', () => {
  it('accepte une configuration de développement minimale', () => {
    expect(parseEnv(base).success).toBe(true)
  })

  it('refuse un NEXTAUTH_SECRET de moins de 32 caractères', () => {
    const result = parseEnv({ ...base, NEXTAUTH_SECRET: 'court' })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.missing.join()).toContain('NEXTAUTH_SECRET')
  })

  it('liste toutes les variables manquantes, sans jamais afficher leur valeur', () => {
    const result = parseEnv({ NODE_ENV: 'development', NEXTAUTH_SECRET: 'secret-tres-court' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.missing).toEqual(expect.arrayContaining(['DATABASE_URL', 'NEXTAUTH_SECRET', 'SUPABASE_SERVICE_ROLE_KEY']))
      expect(result.message).not.toContain('secret-tres-court')
    }
  })

  it('exige DIRECT_URL : sans elle, les migrations Prisma sont impossibles (DB-01)', () => {
    const sansDirect = { ...base }
    delete (sansDirect as Record<string, unknown>).DIRECT_URL
    const result = parseEnv(sansDirect)
    expect(result.success).toBe(false)
    if (!result.success) expect(result.missing).toContain('DIRECT_URL')
  })

  it('en production, exige l’URL du site', () => {
    const result = parseEnv({ ...base, NODE_ENV: 'production' })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.missing).toEqual(['NEXT_PUBLIC_SITE_URL'])
    expect(parseEnv(production).success).toBe(true)
  })

  it('en production, démarre sans Resend ni Upstash mais le signale', () => {
    const result = parseEnv({ ...base, NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://joelyrics.bj' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.warnings.join('\n')).toContain('RESEND_API_KEY')
      expect(result.warnings.join('\n')).toContain('UPSTASH_REDIS_REST_URL')
    }
    const complete = parseEnv(production)
    if (complete.success) expect(complete.warnings).toEqual([])
  })

  it('les chaînes vides comptent comme absentes', () => {
    expect(parseEnv({ ...base, DATABASE_URL: '' }).success).toBe(false)
  })
})

describe('getSiteUrl (SEO-03)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('utilise NEXT_PUBLIC_SITE_URL sans barre finale', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://joelyrics.bj/')
    expect(getSiteUrl()).toBe('https://joelyrics.bj')
  })

  it('en développement sans variable : localhost', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.stubEnv('NODE_ENV', 'development')
    expect(getSiteUrl()).toBe('http://localhost:3000')
  })

  it('en production sans variable : erreur explicite (plus de repli silencieux sur NEXTAUTH_URL)', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.stubEnv('NEXTAUTH_URL', 'https://autre.example')
    vi.stubEnv('NODE_ENV', 'production')
    expect(() => getSiteUrl()).toThrow(/NEXT_PUBLIC_SITE_URL/)
  })
})

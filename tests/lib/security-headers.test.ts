import { describe, it, expect } from 'vitest'
import { buildSecurityHeaders, buildContentSecurityPolicy } from '../../security-headers.mjs'

const headerMap = (isDev: boolean) =>
  Object.fromEntries(buildSecurityHeaders({ isDev }).map(h => [h.key, h.value])) as Record<string, string>

describe('en-têtes de sécurité (SEC-08)', () => {
  it('production : HSTS, nosniff, referrer, anti-iframe, permissions', () => {
    const headers = headerMap(false)
    expect(headers['Strict-Transport-Security']).toMatch(/max-age=31536000/)
    expect(headers['X-Content-Type-Options']).toBe('nosniff')
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['X-Frame-Options']).toBe('DENY')
    expect(headers['Permissions-Policy']).toContain('camera=()')
  })

  it('pas de HSTS en développement (http://localhost)', () => {
    expect(headerMap(true)['Strict-Transport-Security']).toBeUndefined()
  })

  it('CSP en mode Report-Only (observation pendant la recette, rien n’est bloqué)', () => {
    const headers = headerMap(false)
    expect(headers['Content-Security-Policy-Report-Only']).toBeDefined()
    expect(headers['Content-Security-Policy']).toBeUndefined()
  })
})

describe('Content-Security-Policy', () => {
  const directives = (isDev: boolean) =>
    Object.fromEntries(
      buildContentSecurityPolicy({ isDev })
        .split(';')
        .map(d => d.trim().split(/\s+/))
        .filter(parts => parts[0])
        .map(([name, ...values]) => [name, values])
    ) as Record<string, string[]>

  it('interdit l’affichage dans une iframe et les plugins', () => {
    const csp = directives(false)
    expect(csp['frame-ancestors']).toEqual(["'none'"])
    expect(csp['object-src']).toEqual(["'none'"])
    expect(csp['base-uri']).toEqual(["'self'"])
  })

  it('autorise notre service worker, et lui seul (UI-26)', () => {
    const csp = directives(false)
    expect(csp['worker-src']).toEqual(["'self'"])
  })

  it('autorise le lecteur YouTube (iframe + script d’API)', () => {
    const csp = directives(false)
    expect(csp['frame-src']).toEqual(expect.arrayContaining(['https://www.youtube.com', 'https://www.youtube-nocookie.com']))
    expect(csp['script-src']).toContain('https://www.youtube.com')
  })

  it('pas de unsafe-eval en production (seulement en développement pour le rechargement à chaud)', () => {
    expect(directives(false)['script-src']).not.toContain("'unsafe-eval'")
    expect(directives(true)['script-src']).toContain("'unsafe-eval'")
  })

  it('les requêtes du navigateur restent sur le site', () => {
    expect(directives(false)['connect-src']).toEqual(["'self'"])
  })
})

describe('images autorisées (SEC-21)', () => {
  it('uniquement le sous-domaine Supabase du projet, sur le stockage public', async () => {
    const { buildImageRemotePatterns } = await import('../../security-headers.mjs')
    const patterns = buildImageRemotePatterns({ supabaseUrl: 'https://abcd1234.supabase.co', isDev: false })
    expect(patterns).toContainEqual({ protocol: 'https', hostname: 'abcd1234.supabase.co', pathname: '/storage/v1/object/public/**' })
    expect(patterns.some(p => p.hostname.includes('*'))).toBe(false)
    expect(patterns.some(p => p.hostname === 'localhost')).toBe(false)
  })

  it('localhost seulement en développement', async () => {
    const { buildImageRemotePatterns } = await import('../../security-headers.mjs')
    expect(buildImageRemotePatterns({ supabaseUrl: undefined, isDev: true })).toContainEqual({ protocol: 'http', hostname: 'localhost' })
  })

  it('URL Supabase invalide : erreur explicite au démarrage', async () => {
    const { buildImageRemotePatterns } = await import('../../security-headers.mjs')
    expect(() => buildImageRemotePatterns({ supabaseUrl: 'pas une url', isDev: false })).toThrow(/NEXT_PUBLIC_SUPABASE_URL/)
  })
})

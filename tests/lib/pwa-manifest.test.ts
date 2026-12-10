import { describe, it, expect } from 'vitest'
import manifest from '@/app/manifest'
import { PWA_ICON_SIZES, parseIconRequest } from '@/lib/pwa-icons'
import { THEME_COLORS } from '@/lib/theme-colors'

describe('manifeste de l’application (UI-25)', () => {
  const m = manifest()

  it('s’installe et s’ouvre sans barre de navigateur', () => {
    expect(m.display).toBe('standalone')
    expect(m.start_url).toBe('/')
    expect(m.scope).toBe('/')
    expect(m.lang).toBe('fr')
    expect(m.name).toBe('JoeLyrics')
  })

  it('couleurs de la palette (fond de démarrage et barre du système)', () => {
    expect(m.background_color).toBe(THEME_COLORS.light.page)
    expect(m.theme_color).toBe(THEME_COLORS.light.page)
  })

  it('icônes 192 et 512 en PNG, dont une « maskable » (Android adaptatif)', () => {
    const icons = m.icons ?? []
    expect(icons.some(i => i.sizes === '192x192' && i.type === 'image/png')).toBe(true)
    expect(icons.some(i => i.sizes === '512x512' && i.purpose === 'any')).toBe(true)
    expect(icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true)
    for (const icon of icons) expect(icon.src).toMatch(/^\/pwa-icon\/(192|512)(\?maskable=1)?$/)
  })
})

describe('demande d’icône (UI-25)', () => {
  it.each(PWA_ICON_SIZES)('taille %s acceptée', size => {
    expect(parseIconRequest(String(size), null)).toEqual({ size, maskable: false })
  })

  it('variante maskable', () => {
    expect(parseIconRequest('512', '1')).toEqual({ size: 512, maskable: true })
  })

  it.each(['0', '64', '10000', 'abc', '192.5', '-192', ''])('taille « %s » refusée', value => {
    expect(parseIconRequest(value, null)).toBeNull()
  })
})

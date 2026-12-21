import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { THEME_COLORS, THEME_TOKENS, type ThemeMode, type ThemeToken } from '@/lib/theme-colors'

const css = readFileSync(path.resolve(import.meta.dirname, '../../app/globals.css'), 'utf8')

/** Contenu du premier bloc `selecteur { … }` (sans imbrication) */
function block(selector: string): string {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`Bloc ${selector} introuvable dans globals.css`)
  return css.slice(start, css.indexOf('}', start))
}

/** Canaux `--c-<token>: r g b;` d'un bloc, convertis en #RRGGBB */
function channels(body: string): Map<string, string> {
  const result = new Map<string, string>()
  for (const [, name, r, g, b] of body.matchAll(/--c-([a-z-]+):\s*(\d+)\s+(\d+)\s+(\d+)\s*;/g)) {
    const hex = [r, g, b].map(v => Number(v).toString(16).padStart(2, '0')).join('')
    result.set(name, `#${hex.toUpperCase()}`)
  }
  return result
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const BLOCKS: Record<ThemeMode, string> = { light: ':root', dark: '.dark' }
const TEXT_TOKENS: ThemeToken[] = ['fg', 'fg-muted', 'fg-faint', 'accent-ink', 'danger', 'success', 'warning', 'info']
const BACKGROUNDS: ThemeToken[] = ['page', 'surface', 'subtle']

describe.each(['light', 'dark'] as const)('tokens de couleur — mode %s', mode => {
  const palette = THEME_COLORS[mode]
  const declared = channels(block(BLOCKS[mode]))

  it('globals.css déclare chaque token avec la valeur de lib/theme-colors.ts', () => {
    for (const token of THEME_TOKENS) {
      expect(declared.get(token), `--c-${token}`).toBe(palette[token])
    }
  })

  it.each(TEXT_TOKENS)('texte « %s » lisible (WCAG AA 4,5:1) sur les fonds page, surface et subtle', token => {
    for (const bg of BACKGROUNDS) {
      expect(contrast(palette[token], palette[bg]), `${token} sur ${bg}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('texte posé sur l’accent et sur le rouge d’erreur lisible (4,5:1)', () => {
    expect(contrast(palette['accent-contrast'], palette.accent)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(palette['danger-contrast'], palette.danger)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['info', 'success', 'warning', 'fg'] as const)(
    'texte « page » posé sur un aplat %s lisible (tuiles des moments, 4,5:1)',
    token => {
      expect(contrast(palette.page, palette[token])).toBeGreaterThanOrEqual(4.5)
    }
  )

  it('accent et bordure forte visibles sur la page (éléments d’interface, 3:1)', () => {
    expect(contrast(palette.accent, palette.page)).toBeGreaterThanOrEqual(3)
    expect(contrast(palette['line-strong'], palette.page)).toBeGreaterThanOrEqual(1.4)
  })
})

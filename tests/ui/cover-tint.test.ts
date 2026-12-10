import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { COVER_TINT_LIGHTNESS, COVER_TINT_MAX_CHROMA, coverStyle, isHexColor } from '@/lib/cover-tint'
import { THEME_COLORS, type ThemeMode } from '@/lib/theme-colors'

// --- Conversions de couleurs (sRGB ↔ OKLab), d'après la spécification CSS Color 4 ---
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)
const clamp01 = (c: number) => Math.min(1, Math.max(0, c))

function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: L, c: Math.hypot(A, B), h: Math.atan2(B, A) }
}

function oklchToHex({ l: L, c, h }: { l: number; c: number; h: number }): string {
  const A = c * Math.cos(h)
  const B = c * Math.sin(h)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  return '#' + rgb.map(v => Math.round(clamp01(toGamma(v)) * 255).toString(16).padStart(2, '0')).join('')
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Fond teinté tel que calculé par le navigateur : oklch(from cover L min(c, max) h) */
function tint(cover: string, mode: ThemeMode): string {
  const { c, h } = hexToOklch(cover)
  return oklchToHex({ l: COVER_TINT_LIGHTNESS[mode], c: Math.min(c, COVER_TINT_MAX_CHROMA), h })
}

// Pochettes extrêmes : noir, blanc, couleurs saturées, couleurs de la marque
const COVERS = ['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#C2512B', '#F2B544', '#1F4D3A', '#4A2030']
const TEXT_TOKENS = ['fg', 'fg-muted', 'fg-faint', 'accent-ink'] as const

describe.each(['light', 'dark'] as const)('fond teinté par la pochette — mode %s (UI-23)', mode => {
  it.each(COVERS)('pochette %s : texte du thème lisible (4,5:1) sur le fond teinté', cover => {
    const background = tint(cover, mode)
    for (const token of TEXT_TOKENS) {
      expect(contrast(THEME_COLORS[mode][token], background), `${token} sur ${background}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('règles CSS et valeurs injectées (UI-23)', () => {
  const css = readFileSync(path.resolve(import.meta.dirname, '../../app/globals.css'), 'utf8')

  it('globals.css applique les luminosités et la saturation testées ici', () => {
    expect(css).toContain(`oklch(from var(--cover) ${COVER_TINT_LIGHTNESS.light} min(c, ${COVER_TINT_MAX_CHROMA}) h)`)
    expect(css).toContain(`oklch(from var(--cover) ${COVER_TINT_LIGHTNESS.dark} min(c, ${COVER_TINT_MAX_CHROMA}) h)`)
    expect(css).toMatch(/@supports \(color: oklch\(from/)
  })

  it('seule une couleur #RRGGBB est injectée dans le style', () => {
    expect(coverStyle('#C2512B')).toEqual({ '--cover': '#C2512B' })
    expect(coverStyle('red; background: url(x)')).toBeUndefined()
    expect(coverStyle(null)).toBeUndefined()
    expect(isHexColor('#12345')).toBe(false)
  })
})

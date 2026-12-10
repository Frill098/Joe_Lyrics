import type { CSSProperties } from 'react'

/**
 * Teinte des fonds à partir de la couleur dominante d'une pochette (classes .cover-tint et
 * .cover-wash de app/globals.css). La couleur ne donne que la teinte : luminosité et saturation
 * sont fixées par le thème (OKLCH), ce qui garantit la lisibilité du texte quelle que soit la pochette.
 */

/** Luminosité OKLCH du fond teinté, par mode (valeurs reprises dans app/globals.css) */
export const COVER_TINT_LIGHTNESS = { light: 0.93, dark: 0.22 } as const
/** Saturation maximale du fond teinté (valeur reprise dans app/globals.css) */
export const COVER_TINT_MAX_CHROMA = 0.06

const HEX_COLOR = /^#[0-9A-F]{6}$/i

/** Valeur de base sûre à injecter dans un style (#RRGGBB uniquement) */
export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR.test(value)
}

/** Style portant la couleur de pochette (variable --cover) ; undefined si absente ou invalide */
export function coverStyle(color: string | null | undefined): CSSProperties | undefined {
  return isHexColor(color) ? ({ '--cover': color } as CSSProperties) : undefined
}

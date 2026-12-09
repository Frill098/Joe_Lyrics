/** Tailles du texte des paroles (px), réglées par A− / A+ */
export const LYRICS_SIZES = [16, 18, 20, 24, 28, 32] as const

/** 20 px : lisible sur mobile sans zoom */
export const DEFAULT_LYRICS_SIZE_INDEX = 2

/** Clé de mémorisation (préférence propre à l'appareil) */
export const LYRICS_SIZE_STORAGE_KEY = 'joelyrics-lyrics-size'

export function clampSizeIndex(index: number): number {
  return Math.min(Math.max(0, Math.round(index)), LYRICS_SIZES.length - 1)
}

export function parseStoredSizeIndex(stored: string | null): number {
  if (stored === null) return DEFAULT_LYRICS_SIZE_INDEX
  const value = Number(stored)
  return Number.isFinite(value) ? clampSizeIndex(value) : DEFAULT_LYRICS_SIZE_INDEX
}

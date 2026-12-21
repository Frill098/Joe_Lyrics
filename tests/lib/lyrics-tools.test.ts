import { describe, it, expect } from 'vitest'
import { LYRICS_SIZES, DEFAULT_LYRICS_SIZE_INDEX, clampSizeIndex, parseStoredSizeIndex } from '@/lib/lyrics-size'
import { splitStanzas } from '@/lib/lyrics-stanzas'

describe('taille du texte des paroles (UI-17)', () => {
  it('paliers croissants, défaut lisible sur mobile (≥ 18 px)', () => {
    expect([...LYRICS_SIZES]).toEqual([...LYRICS_SIZES].sort((a, b) => a - b))
    expect(LYRICS_SIZES[DEFAULT_LYRICS_SIZE_INDEX]).toBeGreaterThanOrEqual(18)
  })

  it('A− / A+ bornés aux paliers existants', () => {
    expect(clampSizeIndex(-1)).toBe(0)
    expect(clampSizeIndex(99)).toBe(LYRICS_SIZES.length - 1)
  })

  it('valeur mémorisée invalide ou absente → taille par défaut', () => {
    expect(parseStoredSizeIndex(null)).toBe(DEFAULT_LYRICS_SIZE_INDEX)
    expect(parseStoredSizeIndex('abc')).toBe(DEFAULT_LYRICS_SIZE_INDEX)
    expect(parseStoredSizeIndex('99')).toBe(LYRICS_SIZES.length - 1)
    expect(parseStoredSizeIndex('1')).toBe(1)
  })
})

describe('strophes (mode chorale, UI-17)', () => {
  const line = (text: string) => ({ timestamp: -1, text })

  it('découpe aux lignes vides, en conservant l’index d’origine de chaque ligne', () => {
    const stanzas = splitStanzas([line('a'), line('b'), line(''), line(''), line('c'), line('')])
    expect(stanzas.map(s => s.map(l => l.text))).toEqual([['a', 'b'], ['c']])
    expect(stanzas[1][0].index).toBe(4)
  })

  it('paroles vides → aucune strophe', () => {
    expect(splitStanzas([line(''), line('  ')])).toEqual([])
  })
})

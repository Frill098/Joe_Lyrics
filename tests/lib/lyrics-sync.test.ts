import { describe, it, expect } from 'vitest'
import { findActiveLine, isSynchronized } from '@/lib/lyrics-sync'

const lines = [
  { timestamp: 0.5, text: 'À toi la gloire' },
  { timestamp: 4, text: 'Ô Ressuscité' },
  { timestamp: -1, text: '' },
  { timestamp: 9, text: 'À toi la victoire' },
]

describe('findActiveLine (UI-13)', () => {
  it.each([
    [0, -1],
    [0.5, 0],
    [3.99, 0],
    [4, 1],
    [8, 1],
    [9, 3],
    [500, 3],
  ])('à %s s → ligne %s', (time, expected) => {
    expect(findActiveLine(lines, time)).toBe(expected)
  })

  it('paroles non synchronisées → aucune ligne active', () => {
    expect(findActiveLine([{ timestamp: -1, text: 'a' }, { timestamp: -1, text: 'b' }], 30)).toBe(-1)
  })

  it('liste vide → aucune ligne active', () => {
    expect(findActiveLine([], 10)).toBe(-1)
  })
})

describe('isSynchronized', () => {
  it('vrai dès qu’une ligne a un horodatage', () => {
    expect(isSynchronized(lines)).toBe(true)
    expect(isSynchronized([{ timestamp: -1, text: 'a' }])).toBe(false)
  })
})

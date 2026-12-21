import { describe, it, expect } from 'vitest'
import { parseLyrics, readStoredLyrics, generateLRCFile, formatLrcTime } from '@/lib/lyrics-parser'

describe('parseLyrics — texte brut', () => {
  it('conserve une ligne vide entre deux strophes', () => {
    const { lines, format } = parseLyrics('Ligne 1\nLigne 2\n\n\n\nLigne 3')
    expect(format).toBe('plain')
    expect(lines.map(l => l.text)).toEqual(['Ligne 1', 'Ligne 2', '', 'Ligne 3'])
  })

  it('ne prend pas une référence biblique en milieu de ligne pour un horodatage', () => {
    const { lines } = parseLyrics('Jean 3:16 Car Dieu a tant aimé le monde')
    expect(lines).toEqual([{ timestamp: -1, time: '', text: 'Jean 3:16 Car Dieu a tant aimé le monde' }])
  })

  it('lit un horodatage « MM:SS texte » en début de ligne', () => {
    const { lines } = parseLyrics('01:05 Alléluia')
    expect(lines[0]).toEqual({ timestamp: 65, time: '[01:05]', text: 'Alléluia' })
  })

  it('gère les fins de ligne Windows', () => {
    const { lines } = parseLyrics('A\r\nB')
    expect(lines.map(l => l.text)).toEqual(['A', 'B'])
  })
})

describe('parseLyrics — LRC', () => {
  it('trie les lignes par horodatage', () => {
    const { lines, format } = parseLyrics('[00:10.50] Deux\n[00:02.00] Un')
    expect(format).toBe('lrc')
    expect(lines.map(l => l.text)).toEqual(['Un', 'Deux'])
    expect(lines[1].timestamp).toBeCloseTo(10.5)
  })
})

describe('readStoredLyrics', () => {
  it('lit le format JSON stocké en base', () => {
    const raw = JSON.stringify([{ timestamp: 3, time: '[00:03]', text: 'Gloire' }])
    expect(readStoredLyrics(raw)).toEqual([{ timestamp: 3, time: '[00:03]', text: 'Gloire' }])
  })

  it('lit l’ancien format LRC stocké en texte', () => {
    expect(readStoredLyrics('[00:01.00] Amen')[0].text).toBe('Amen')
  })

  it('ignore les entrées JSON invalides et renvoie [] si vide', () => {
    expect(readStoredLyrics(null)).toEqual([])
    expect(readStoredLyrics('   ')).toEqual([])
    expect(readStoredLyrics('[{"foo":1}]')).toEqual([{ timestamp: -1, time: '', text: '[{"foo":1}]' }])
  })
})

describe('generateLRCFile / formatLrcTime', () => {
  it('produit un LRC avec centièmes et ignore les lignes non synchronisées', () => {
    const lrc = generateLRCFile([
      { timestamp: 65.5, time: '[01:05]', text: 'Hosanna' },
      { timestamp: -1, time: '', text: '' },
    ])
    expect(lrc).toBe('[01:05.50] Hosanna')
  })

  it('formate un horodatage', () => {
    expect(formatLrcTime(125)).toBe('[02:05]')
    expect(formatLrcTime(-1)).toBe('')
  })
})

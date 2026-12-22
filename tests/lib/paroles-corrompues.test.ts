import { describe, it, expect, vi, afterEach } from 'vitest'
import { readStoredLyrics } from '@/lib/lyrics-parser'

/**
 * ERR-09 : des paroles illisibles renvoyaient un tableau vide sans la moindre trace.
 * La page s'affichait sans paroles et personne n'était averti que la donnée était cassée.
 * Le repli LRC reste prioritaire : on ne journalise que si tout échoue.
 */
afterEach(() => vi.restoreAllMocks())

describe('paroles stockées illisibles (ERR-09)', () => {
  it('une absence de paroles n’est pas une erreur (pas de bruit dans les logs)', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const vide of [null, undefined, '', '   ']) {
      expect(readStoredLyrics(vide)).toEqual([])
    }
    expect(log).not.toHaveBeenCalled()
  })

  it('un JSON corrompu mais récupérable en LRC passe par le repli, sans alerte', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const lignes = readStoredLyrics('[00:12]Première ligne\n[00:15]Deuxième ligne')
    expect(lignes.length).toBeGreaterThan(0)
    expect(log).not.toHaveBeenCalled()
  })

  it('des paroles totalement illisibles sont signalées dans les logs', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const lignes = readStoredLyrics('[{"text":')
    expect(lignes).toEqual([])
    expect(log).toHaveBeenCalled()
  })

  it('le message ne contient pas le texte des paroles (volume des logs)', () => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
    readStoredLyrics('[{"corrompu' + 'x'.repeat(5000))
    const message = log.mock.calls[0]?.join(' ') ?? ''
    expect(message.length).toBeLessThan(300)
  })
})

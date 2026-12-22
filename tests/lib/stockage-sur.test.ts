import { describe, it, expect } from 'vitest'
import { safeJsonParse, readStoredTheme, type Theme } from '@/lib/safe-storage'

/**
 * BUG-14b / BUG-25 : le stockage navigateur est une entrée non fiable. Il peut être
 * bloqué (navigation privée stricte → localStorage lève), vidé, ou contenir une valeur
 * d'une version précédente. Toute lecture doit être protégée et validée.
 */
describe('lecture JSON tolérante (BUG-14b)', () => {
  it('lit un JSON valide', () => {
    expect(safeJsonParse('{"a":1}')).toEqual({ a: 1 })
    expect(safeJsonParse('[1,2]')).toEqual([1, 2])
  })

  it('renvoie null sur un contenu corrompu au lieu de lever', () => {
    for (const brut of ['{pas du json', '', 'undefined', '{"a":', null]) {
      expect(safeJsonParse(brut)).toBeNull()
    }
  })

  it('un JSON valide mais « null » reste null', () => {
    expect(safeJsonParse('null')).toBeNull()
  })
})

describe('thème stocké (BUG-25)', () => {
  it('accepte les deux thèmes connus', () => {
    expect(readStoredTheme('dark')).toBe('dark')
    expect(readStoredTheme('light')).toBe('light')
  })

  it('rejette toute autre valeur : une valeur inconnue ne doit pas devenir un thème', () => {
    for (const valeur of ['bleu', 'DARK', '', 'null', '{}', null, undefined]) {
      expect(readStoredTheme(valeur as string | null)).toBeNull()
    }
  })

  it('le type renvoyé est bien un thème ou rien', () => {
    const t: Theme | null = readStoredTheme('dark')
    expect(t).toBe('dark')
  })
})

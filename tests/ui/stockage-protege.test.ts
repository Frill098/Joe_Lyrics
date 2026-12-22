import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const lire = (f: string) => readFileSync(join(process.cwd(), f), 'utf8')

/**
 * BUG-14b / BUG-25 : en navigation privée stricte, le simple accès à localStorage lève.
 * Une lecture non protégée casse le composant au montage. Et une valeur inconnue (version
 * précédente du site) ne doit jamais être acceptée telle quelle.
 */
const FICHIERS = [
  'components/providers/ThemeProvider.tsx',
  'components/providers/MusicPlayerProvider.tsx',
  'components/lyrics/useLyricsFontSize.ts',
  'components/auth/EmailVerificationBanner.tsx',
]

describe('accès au stockage navigateur (BUG-14b / BUG-25)', () => {
  it.each(FICHIERS)('%s protège ses accès au stockage', fichier => {
    const code = lire(fichier)
    const accedeAuStockage = /(?:local|session)Storage\./.test(code)
    if (!accedeAuStockage) return
    // Soit un try/catch sur place, soit les helpers de lib/safe-storage
    const protege = code.includes('try {') || code.includes('safe-storage')
    expect(protege, `${fichier} accède au stockage sans protection`).toBe(true)
  })

  it('le thème stocké est validé, jamais accepté tel quel', () => {
    const theme = lire('components/providers/ThemeProvider.tsx')
    expect(theme).toContain('readStoredTheme')
    // Le cast « as Theme » sur la valeur brute était le défaut d'origine
    expect(theme).not.toMatch(/getItem\([^)]*\)\s+as\s+Theme/)
  })

  it('le script anti-flash valide la même chose que ThemeProvider', () => {
    const layout = lire('app/layout.tsx')
    expect(layout).toContain("saved !== 'dark' && saved !== 'light'")
  })

  it('la file de lecture restaurée est validée piste par piste', () => {
    const player = lire('components/providers/MusicPlayerProvider.tsx')
    expect(player).toContain('isTrack')
    expect(player).toContain('filter(isTrack)')
  })
})

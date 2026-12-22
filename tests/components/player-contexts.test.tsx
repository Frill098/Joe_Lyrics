import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const source = readFileSync(join(process.cwd(), 'components/providers/MusicPlayerProvider.tsx'), 'utf8')

/**
 * BUG-14 : `currentTime` avançait dans le contexte unique du lecteur, re-rendant les
 * 21 composants qui le consomment à chaque tick de progression, alors que 6 seulement
 * ont besoin du temps courant. Il faut deux contextes distincts.
 */
describe('contextes du lecteur (BUG-14)', () => {
  it('un contexte séparé porte la progression', () => {
    expect(source).toMatch(/PlayerProgressContext\s*=\s*createContext/)
  })

  it('le contexte d’état ne contient plus currentTime', () => {
    const debut = source.indexOf('interface MusicPlayerContextType')
    const contrat = source.slice(debut, source.indexOf('}', debut))
    expect(contrat).not.toMatch(/^\s*currentTime:/m)
  })

  it('la valeur mémoïsée de l’état ne dépend plus de currentTime', () => {
    // Borne : la fin de l'appel useMemo (le JSX qui suit contient légitimement currentTime,
    // puisqu'il alimente le contexte de progression).
    const debut = source.indexOf('const value = useMemo')
    const bloc = source.slice(debut, source.indexOf('])', debut))
    expect(bloc).not.toContain('currentTime')
  })

  it('un hook dédié expose la progression', () => {
    expect(source).toMatch(/export const usePlayerProgress/)
  })

  it('useMusicPlayer reste disponible (les composants existants continuent de marcher)', () => {
    expect(source).toMatch(/export const useMusicPlayer/)
  })
})

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const lire = (f: string) => readFileSync(join(process.cwd(), f), 'utf8')

/**
 * BUG-18 : chaque FavoriteButton chargeait la liste complète des favoris de l'utilisateur
 * pour savoir si un seul élément s'y trouvait — autant de requêtes identiques que de boutons —
 * et GlobalMusicBar refaisait la sienne à chaque changement de piste, d'où deux sources de
 * vérité qui pouvaient diverger. Ce test empêche le retour de ces requêtes.
 */
describe('état partagé des favoris (BUG-18)', () => {
  it('FavoriteButton ne lit plus les favoris lui-même', () => {
    const code = lire('components/shared/FavoriteButton.tsx')
    expect(code).not.toContain('/api/favoris')
    expect(code).toContain('useFavorites')
  })

  it('GlobalMusicBar ne lit plus les favoris à chaque piste', () => {
    const code = lire('components/player/GlobalMusicBar.tsx')
    expect(code).not.toMatch(/fetch\([`'"]\/api\/favoris\?/)
    expect(code).toContain('useFavorites')
  })

  it('le provider est branché dans le layout', () => {
    const layout = lire('app/layout.tsx')
    expect(layout).toContain('<FavoritesProvider>')
  })

  it('le provider ne charge les favoris qu’une fois par session', () => {
    const code = lire('components/providers/FavoritesProvider.tsx')
    // Une seule lecture, et l'effet ne dépend que de l'identité de l'utilisateur
    expect((code.match(/fetch\('\/api\/favoris'/g) ?? []).length).toBe(1)
    expect(code).toContain('[userId, status]')
  })

  it('les requêtes obsolètes sont annulées (changement de session)', () => {
    expect(lire('components/providers/FavoritesProvider.tsx')).toContain('AbortController')
  })

  it('plus aucun « any » dans le bouton favori', () => {
    expect(lire('components/shared/FavoriteButton.tsx')).not.toMatch(/:\s*any\b/)
  })
})

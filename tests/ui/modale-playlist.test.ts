import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const code = readFileSync(join(process.cwd(), 'components/modals/AddToPlaylistModal.tsx'), 'utf8')

/**
 * BUG-19 / ERR-02 : la modale lisait /api/playlists/{id} une fois par playlist, en série,
 * à l'ouverture ET à l'enregistrement. À l'enregistrement, elle comparait en plus deux fois
 * la même valeur (wasSelected et isNowSelected lisaient tous deux selectedPlaylists).
 */
describe('modale « Ajouter à une playlist » (BUG-19, ERR-02)', () => {
  it('une seule lecture à l’ouverture, avec chanson_id', () => {
    expect(code).toContain('/api/playlists?chanson_id=')
  })

  it('plus aucune lecture d’une playlist individuelle', () => {
    // Seules les écritures …/chansons restent, une par playlist réellement modifiée
    expect(code).not.toMatch(/fetch\(`\/api\/playlists\/\$\{playlist\.id_playlist\}`\)/)
  })

  it('l’enregistrement compare à l’état initial, pas à lui-même', () => {
    expect(code).toContain('etatInitial.has(playlist.id_playlist)')
    // Le commentaire du correctif mentionne l'ancien nom : on vise la déclaration
    expect(code).not.toContain('const wasSelected')
  })

  it('une erreur de chargement est affichée, avec une reprise', () => {
    expect(code).toMatch(/loadError \?/)
    expect(code).toContain('Réessayer')
  })

  it('l’état est réinitialisé à chaque ouverture', () => {
    expect(code).toContain('setSelectedPlaylists(new Set())')
    expect(code).toContain('AbortController')
  })
})

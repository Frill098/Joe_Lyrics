import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const code = readFileSync(join(process.cwd(), 'components/admin/LyricsSyncEditor.tsx'), 'utf8')

/**
 * BUG-15 : modifications en place des lignes et clés React par position.
 * BUG-16 : bouton lecture désynchronisé du lecteur YouTube, et musique du site qui
 * continuait de jouer pendant la synchronisation.
 */
describe('éditeur de paroles synchronisées (BUG-15)', () => {
  it('aucune modification en place d’une ligne', () => {
    expect(code).not.toMatch(/newLyrics\[index\]\.(text|timestamp)\s*=/)
  })

  it('les lignes sont identifiées par un identifiant stable, pas par leur position', () => {
    expect(code).toContain('key={line.id}')
    expect(code).not.toContain('key={index}')
  })

  it('les identifiants locaux ne partent pas au serveur', () => {
    expect(code).toContain('fromEditable(lyrics)')
  })
})

describe('lecture dans l’éditeur (BUG-16)', () => {
  it('le bouton suit les événements réels du lecteur', () => {
    expect(code).toContain('onPause={() => setIsPlaying(false)}')
    expect(code).toContain('onEnded={() => setIsPlaying(false)}')
    expect(code).toContain('onPlay={handlePlay}')
  })

  it('la musique du site est mise en pause quand l’éditeur joue', () => {
    expect(code).toMatch(/if \(lecteurGlobalJoue\) basculerLecteurGlobal\(\)/)
  })

  it('LyricsPlayer.tsx, code mort, reste supprimé', () => {
    expect(existsSync(join(process.cwd(), 'components/shared/LyricsPlayer.tsx'))).toBe(false)
  })
})

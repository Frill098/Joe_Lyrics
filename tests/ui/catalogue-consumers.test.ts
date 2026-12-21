import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Les réponses de /api/artistes et /api/albums sont passées d'un tableau à
 * { artistes | albums, pagination }. Un appelant resté sur `data.data || []` reçoit
 * un objet, le traite comme une liste vide et n'affiche plus rien — sans lever d'erreur.
 * Ce test fige la mise à jour des appelants, qu'aucun test de rendu ne couvre.
 */
const CONSOMMATEURS = [
  'app/(public)/artistes/page.tsx',
  'app/(public)/albums/page.tsx',
  'components/admin/AlbumsTab.tsx',
  'components/admin/ArtistesTab.tsx',
  'components/modals/AlbumFormModal.tsx',
  'components/modals/ChansonFormModal.tsx',
  'components/modals/EvenementFormModal.tsx',
]

const lire = (fichier: string) => readFileSync(join(process.cwd(), fichier), 'utf8')

describe('appelants du catalogue paginé', () => {
  it.each(CONSOMMATEURS)('%s lit la liste dans la clé nommée', fichier => {
    const code = lire(fichier)
    const litArtistes = code.includes('data.data?.artistes')
    const litAlbums = code.includes('data.data?.albums')
    expect(litArtistes || litAlbums, `${fichier} ne lit ni data.data?.artistes ni data.data?.albums`).toBe(true)
  })

  it.each(CONSOMMATEURS)('%s n’utilise plus l’ancienne forme « data.data || [] »', fichier => {
    expect(lire(fichier)).not.toContain('data.data || []')
  })

  it('les formulaires demandent tout le catalogue, pas une seule page', () => {
    // Une liste déroulante tronquée à 24 entrées empêcherait de choisir un artiste.
    for (const fichier of CONSOMMATEURS.filter(f => f.includes('Modal') || f.includes('Tab'))) {
      expect(lire(fichier), `${fichier} doit passer une limite explicite`).toContain('MAX_PAGE_SIZE')
    }
  })

  it('les pages publiques paginent et offrent « Afficher plus »', () => {
    for (const fichier of ['app/(public)/artistes/page.tsx', 'app/(public)/albums/page.tsx']) {
      const code = lire(fichier)
      expect(code).toContain('Afficher plus')
      expect(code).toMatch(/page:\s*String\(page\)/)
      expect(code).toContain('totalPages')
    }
  })
})

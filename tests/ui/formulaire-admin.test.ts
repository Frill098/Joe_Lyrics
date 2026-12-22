import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chansonSchema } from '@/lib/validations'

const lire = (f: string) => readFileSync(join(process.cwd(), f), 'utf8')

/**
 * BUG-23 : l'attribut `required` du navigateur bloque un champ vide, mais pas un titre fait
 * uniquement d'espaces («&nbsp;&nbsp;&nbsp; » le satisfait). Côté serveur, `min(1)` l'acceptait
 * aussi : une chanson pouvait être créée avec un titre invisible.
 */
describe('titre et slug non vides (BUG-23)', () => {
  const base = { slug: 'mon-chant', id_artiste: 1 }

  it('refuse un titre fait uniquement d’espaces', () => {
    expect(chansonSchema.safeParse({ ...base, titre: '   ' }).success).toBe(false)
  })

  it('refuse une tabulation ou un retour à la ligne seuls', () => {
    for (const titre of ['\t', '\n', ' \t \n ']) {
      expect(chansonSchema.safeParse({ ...base, titre }).success).toBe(false)
    }
  })

  it('accepte un titre normal et retire les espaces autour', () => {
    const resultat = chansonSchema.safeParse({ ...base, titre: '  Mon chant  ' })
    expect(resultat.success).toBe(true)
    if (resultat.success) expect(resultat.data.titre).toBe('Mon chant')
  })

  it('le formulaire vérifie aussi avant d’envoyer (message immédiat)', () => {
    const code = lire('components/modals/ChansonFormModal.tsx')
    expect(code).toMatch(/titre\.trim\(\)/)
  })
})

describe('cohérence artiste / album (BUG-23)', () => {
  it('changer d’artiste réinitialise l’album', () => {
    const code = lire('components/modals/ChansonFormModal.tsx')
    expect(code).toMatch(/id_artiste: parseInt\(e\.target\.value\), id_album: 0/)
  })
})

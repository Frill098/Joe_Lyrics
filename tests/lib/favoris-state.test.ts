import { describe, it, expect } from 'vitest'
import {
  favorisKey,
  favorisSetFromResponse,
  withFavori,
  withoutFavori,
  type FavoriType,
} from '@/lib/favoris-state'

/**
 * BUG-18 : chaque FavoriteButton chargeait la liste complète des favoris de l'utilisateur
 * pour savoir si un seul élément s'y trouvait, et GlobalMusicBar refaisait sa propre requête
 * à chaque changement de piste — deux sources de vérité qui pouvaient diverger.
 * L'état est désormais partagé ; cette logique pure en est le cœur.
 */
describe('clé d’un favori (BUG-18)', () => {
  it('distingue le type et l’identifiant', () => {
    expect(favorisKey('chanson', 5)).toBe('chanson:5')
    expect(favorisKey('artiste', 5)).toBe('artiste:5')
    expect(favorisKey('album', 5)).toBe('album:5')
  })

  it('la chanson 5 et l’artiste 5 ne sont pas le même favori', () => {
    expect(favorisKey('chanson', 5)).not.toBe(favorisKey('artiste', 5))
  })
})

describe('lecture de la réponse de /api/favoris (BUG-18)', () => {
  it('construit l’ensemble des favoris depuis le tableau enrichi', () => {
    const payload = {
      data: [
        { type_cible: 'chanson', id_cible: 5, chanson: { slug: 'a' } },
        { type_cible: 'artiste', id_cible: 8, artiste: { slug: 'b' } },
      ],
    }
    const set = favorisSetFromResponse(payload)
    expect(set.has('chanson:5')).toBe(true)
    expect(set.has('artiste:8')).toBe(true)
    expect(set.size).toBe(2)
  })

  it('résiste à une réponse vide, en erreur ou inattendue', () => {
    for (const p of [{ data: [] }, { error: 'Non authentifié' }, null, undefined, 'texte', { data: {} }]) {
      expect(favorisSetFromResponse(p).size).toBe(0)
    }
  })

  it('ignore une entrée sans type ou sans identifiant exploitable', () => {
    const payload = {
      data: [
        { type_cible: 'inconnu', id_cible: 1 },
        { type_cible: 'chanson' },
        { type_cible: 'chanson', id_cible: 'cinq' },
        { type_cible: 'chanson', id_cible: 7 },
      ],
    }
    expect([...favorisSetFromResponse(payload)]).toEqual(['chanson:7'])
  })
})

describe('mise à jour optimiste (BUG-18)', () => {
  const base: ReadonlySet<string> = new Set(['chanson:1'])

  it('ajoute sans modifier l’ensemble d’origine (immutabilité)', () => {
    const apres = withFavori(base, 'chanson', 2)
    expect(apres.has('chanson:2')).toBe(true)
    expect(base.has('chanson:2')).toBe(false)
  })

  it('retire sans modifier l’ensemble d’origine', () => {
    const apres = withoutFavori(base, 'chanson', 1)
    expect(apres.has('chanson:1')).toBe(false)
    expect(base.has('chanson:1')).toBe(true)
  })

  it('ajouter deux fois le même favori ne le duplique pas', () => {
    const apres = withFavori(withFavori(base, 'chanson', 2), 'chanson', 2)
    expect(apres.size).toBe(2)
  })

  it('retirer un favori absent ne change rien', () => {
    expect([...withoutFavori(base, 'album' as FavoriType, 99)]).toEqual(['chanson:1'])
  })
})

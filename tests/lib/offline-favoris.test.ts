import { describe, it, expect } from 'vitest'
import { slugsFromFavoris } from '@/components/providers/OfflineProvider'
import { lyricsUrlForSlug } from '@/lib/offline-cache'

/**
 * La forme attendue est celle que renvoie réellement GET /api/favoris :
 * apiSuccess(enrichis) → { data: [ { type_cible, chanson: {...} | null, ... } ] }.
 * Une lecture erronée ici ne casse rien visiblement : elle n'enregistre simplement
 * aucune parole hors ligne. D'où ce test.
 */
describe('lecture des favoris pour le hors ligne (UI-27)', () => {
  it('retient les slugs des chansons favorites', () => {
    const payload = {
      data: [
        { type_cible: 'chanson', chanson: { slug: 'mon-chant' }, artiste: null, album: null },
        { type_cible: 'chanson', chanson: { slug: 'autre-chant' }, artiste: null, album: null },
      ],
    }
    expect(slugsFromFavoris(payload)).toEqual(['mon-chant', 'autre-chant'])
  })

  it('ignore les favoris qui ne sont pas des chansons', () => {
    const payload = {
      data: [
        { type_cible: 'artiste', chanson: null, artiste: { slug: 'un-artiste' }, album: null },
        { type_cible: 'album', chanson: null, artiste: null, album: { slug: 'un-album' } },
        { type_cible: 'chanson', chanson: { slug: 'mon-chant' }, artiste: null, album: null },
      ],
    }
    expect(slugsFromFavoris(payload)).toEqual(['mon-chant'])
  })

  it('ne retient qu’une fois un chant en double', () => {
    const payload = {
      data: [
        { type_cible: 'chanson', chanson: { slug: 'mon-chant' } },
        { type_cible: 'chanson', chanson: { slug: 'mon-chant' } },
      ],
    }
    expect(slugsFromFavoris(payload)).toEqual(['mon-chant'])
  })

  it('résiste à une réponse vide, inattendue ou en erreur', () => {
    expect(slugsFromFavoris({ data: [] })).toEqual([])
    expect(slugsFromFavoris({ error: 'Non authentifié' })).toEqual([])
    expect(slugsFromFavoris(null)).toEqual([])
    expect(slugsFromFavoris(undefined)).toEqual([])
    expect(slugsFromFavoris('texte')).toEqual([])
    // Forme que le code supposait à tort au départ : elle ne doit rien renvoyer, pas planter.
    expect(slugsFromFavoris({ data: { chansons: [{ slug: 'mon-chant' }] } })).toEqual([])
  })

  it('ignore une chanson sans slug exploitable', () => {
    const payload = {
      data: [
        { type_cible: 'chanson', chanson: { slug: '' } },
        { type_cible: 'chanson', chanson: { slug: 42 } },
        { type_cible: 'chanson', chanson: null },
        { type_cible: 'chanson' },
        { type_cible: 'chanson', chanson: { slug: 'bon-chant' } },
      ],
    }
    expect(slugsFromFavoris(payload)).toEqual(['bon-chant'])
  })

  it('produit les adresses que le service worker ira chercher', () => {
    const payload = { data: [{ type_cible: 'chanson', chanson: { slug: 'mon-chant' } }] }
    expect(slugsFromFavoris(payload).map(lyricsUrlForSlug)).toEqual(['/api/chansons/mon-chant'])
  })
})

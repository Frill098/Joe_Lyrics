import { describe, it, expect } from 'vitest'
import {
  toEditable,
  fromEditable,
  updateLine,
  insertLineAfter,
  removeLine,
} from '@/lib/lyrics-editing'

/**
 * BUG-15 : l'éditeur de paroles synchronisées modifiait les objets ligne en place
 * (`newLyrics[i].text = …`) et utilisait la position comme clé React. Ces fonctions
 * pures donnent à chaque ligne un identifiant stable et ne modifient jamais l'existant.
 */
const original = [
  { text: 'Première', timestamp: 1 },
  { text: 'Deuxième', timestamp: -1 },
]

describe('identifiants stables (BUG-15)', () => {
  it('chaque ligne reçoit un identifiant unique', () => {
    const lignes = toEditable(original)
    expect(new Set(lignes.map(l => l.id)).size).toBe(2)
  })

  it('l’identifiant d’une ligne ne change pas quand on en insère une avant elle', () => {
    const lignes = toEditable(original)
    const idDeuxieme = lignes[1].id
    const apres = insertLineAfter(lignes, lignes[0].id)
    expect(apres[2].id).toBe(idDeuxieme)
    expect(apres[2].text).toBe('Deuxième')
  })

  it('une liste vide donne une ligne vide à remplir', () => {
    const lignes = toEditable([])
    expect(lignes).toHaveLength(1)
    expect(lignes[0]).toMatchObject({ text: '', timestamp: -1 })
  })
})

describe('modifications immuables (BUG-15)', () => {
  it('toEditable ne partage aucun objet avec l’original', () => {
    const lignes = toEditable(original)
    lignes[0].text = 'modifié'
    expect(original[0].text).toBe('Première')
  })

  it('updateLine renvoie une nouvelle liste et ne touche pas l’ancienne', () => {
    const avant = toEditable(original)
    const apres = updateLine(avant, avant[0].id, { text: 'Nouveau' })
    expect(apres[0].text).toBe('Nouveau')
    expect(avant[0].text).toBe('Première')
    expect(apres[1]).toBe(avant[1])
  })

  it('updateLine peut poser ou effacer un timestamp', () => {
    const lignes = toEditable(original)
    expect(updateLine(lignes, lignes[1].id, { timestamp: 12.5 })[1].timestamp).toBe(12.5)
    expect(updateLine(lignes, lignes[0].id, { timestamp: -1 })[0].timestamp).toBe(-1)
  })

  it('removeLine retire la bonne ligne sans toucher l’ancienne liste', () => {
    const avant = toEditable(original)
    const apres = removeLine(avant, avant[0].id)
    expect(apres.map(l => l.text)).toEqual(['Deuxième'])
    expect(avant).toHaveLength(2)
  })

  it('fromEditable retire les identifiants avant l’envoi au serveur', () => {
    expect(fromEditable(toEditable(original))).toEqual(original)
  })
})

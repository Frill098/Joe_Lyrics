import { describe, it, expect } from 'vitest'
import { chansonSchema, chansonUpdateSchema } from '@/lib/validations'

/**
 * Le formulaire d'administration envoie « image_url » (ChansonFormModal) et la colonne
 * existe dans le modèle Chanson. Tant que le schéma ne déclarait pas ce champ, Zod le
 * retirait silencieusement : l'image était perdue sans aucun message d'erreur.
 */
const chansonValide = {
  titre: 'Mon chant',
  slug: 'mon-chant',
  id_artiste: 1,
}

describe('image d’une chanson : création', () => {
  it('conserve l’image envoyée par le formulaire', () => {
    const resultat = chansonSchema.parse({
      ...chansonValide,
      image_url: 'https://exemple.com/pochette.jpg',
    })
    expect(resultat.image_url).toBe('https://exemple.com/pochette.jpg')
  })

  it('accepte une chanson sans image', () => {
    expect(chansonSchema.parse(chansonValide).image_url).toBeUndefined()
    expect(chansonSchema.parse({ ...chansonValide, image_url: null }).image_url).toBeNull()
  })

  it('refuse une adresse d’image invalide au lieu de l’ignorer', () => {
    const resultat = chansonSchema.safeParse({ ...chansonValide, image_url: 'pas-une-url' })
    expect(resultat.success).toBe(false)
  })
})

describe('image d’une chanson : modification', () => {
  it('conserve l’image lors d’une modification', () => {
    const resultat = chansonUpdateSchema.parse({ image_url: 'https://exemple.com/autre.webp' })
    expect(resultat.image_url).toBe('https://exemple.com/autre.webp')
  })

  it('permet de retirer l’image (null) sans la toucher si le champ est absent', () => {
    expect(chansonUpdateSchema.parse({ image_url: null }).image_url).toBeNull()
    expect(chansonUpdateSchema.parse({ titre: 'Nouveau titre' }).image_url).toBeUndefined()
  })
})

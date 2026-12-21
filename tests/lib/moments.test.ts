import { describe, it, expect } from 'vitest'
import { MOMENTS, MOMENT_VALUES, momentFromSlug, momentLabel } from '@/lib/moments'
import { chansonSchema, chansonUpdateSchema } from '@/lib/validations'

const base = { titre: 'À toi la gloire', slug: 'a-toi-la-gloire', id_artiste: 1 }

describe('moments (UI-14)', () => {
  it('liste validée, dans l’ordre d’affichage', () => {
    expect(MOMENTS.map(m => m.label)).toEqual(['Louange', 'Adoration', 'Culte du dimanche', 'Mariage', 'Veillée', 'Obsèques'])
    expect(MOMENT_VALUES).toEqual(['louange', 'adoration', 'culte_dimanche', 'mariage', 'veillee', 'obseques'])
  })

  it('adresse de page ↔ valeur en base', () => {
    expect(momentFromSlug('culte-du-dimanche')).toBe('culte_dimanche')
    expect(momentFromSlug('veillee')).toBe('veillee')
    expect(momentFromSlug('inconnu')).toBeNull()
    expect(momentLabel('obseques')).toBe('Obsèques')
  })
})

describe('validation des moments d’une chanson (UI-14)', () => {
  it('création sans moments → liste vide', () => {
    expect(chansonSchema.parse(base).moments).toEqual([])
  })

  it('moments connus acceptés, doublons retirés', () => {
    expect(chansonSchema.parse({ ...base, moments: ['louange', 'mariage', 'louange'] }).moments).toEqual(['louange', 'mariage'])
  })

  it('moment inconnu refusé', () => {
    expect(chansonSchema.safeParse({ ...base, moments: ['anniversaire'] }).success).toBe(false)
  })

  it('modification sans moments : champ absent (rien n’est effacé)', () => {
    expect(chansonUpdateSchema.parse({ titre: 'Nouveau titre' })).not.toHaveProperty('moments')
  })
})

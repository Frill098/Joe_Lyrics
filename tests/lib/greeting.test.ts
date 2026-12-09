import { describe, it, expect } from 'vitest'
import { getGreeting } from '@/lib/greeting'

// Heures données en UTC ; le Bénin est à UTC+1
describe('salutation de l’accueil (UI-15)', () => {
  it.each([
    ['2026-12-08T07:30:00Z', 'Bonjour', 'mardi matin'],
    ['2026-12-08T13:00:00Z', 'Bonjour', 'mardi après-midi'],
    ['2026-12-08T17:30:00Z', 'Bonsoir', 'mardi soir'],
    ['2026-12-08T23:30:00Z', 'Bonsoir', 'mercredi nuit'],
    ['2026-12-09T03:00:00Z', 'Bonsoir', 'mercredi nuit'],
  ])('%s → %s (%s)', (iso, salutation, moment) => {
    const greeting = getGreeting(new Date(iso), null)
    expect(greeting.title.startsWith(salutation)).toBe(true)
    expect(greeting.subtitle).toBe(moment)
  })

  it('utilisateur connecté : prénom seul', () => {
    expect(getGreeting(new Date('2026-12-08T09:00:00Z'), 'Godpeace Agbo').title).toBe('Bonjour, Godpeace')
  })

  it('visiteur : « Bienvenue » sous la salutation', () => {
    expect(getGreeting(new Date('2026-12-08T09:00:00Z'), null).title).toBe('Bonjour, bienvenue')
  })
})

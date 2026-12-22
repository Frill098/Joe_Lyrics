// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'

const { player } = vi.hoisted(() => ({
  player: { currentTrack: null, isPlaying: false, playTrack: vi.fn(), togglePlay: vi.fn() },
}))
vi.mock('@/components/providers/MusicPlayerProvider', () => ({
  useMusicPlayer: () => player,
  // BUG-14 : la progression vient désormais d'un contexte séparé
  usePlayerProgress: () => player.currentTime ?? 0,
}))

import HomeGreeting from '@/components/home/HomeGreeting'
import ResumeGrid from '@/components/home/ResumeGrid'
import ChantDuJourCard from '@/components/home/ChantDuJourCard'
import MomentsGrid from '@/components/home/MomentsGrid'

afterEach(cleanup)

const chanson = {
  id_chanson: 7, slug: 'a-toi-la-gloire', titre: 'À toi la gloire', duree: null, image_url: null,
  youtube_url: 'https://youtu.be/x', artiste: { nom: 'Chorale', slug: 'chorale' }, album: null,
}

describe('nouvel accueil (UI-15)', () => {
  it('salutation en titre de page et accès à la recherche', () => {
    render(<HomeGreeting greeting={{ title: 'Bonsoir, Godpeace', subtitle: 'mardi soir' }} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Bonsoir, Godpeace' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Chanson, artiste, paroles/ }).getAttribute('href')).toBe('/search')
  })

  it('« Reprendre » masqué sans historique, affiché sinon', () => {
    const { container } = render(<ResumeGrid chansons={[]} />)
    expect(container.innerHTML).toBe('')
    render(<ResumeGrid chansons={[chanson]} />)
    expect(screen.getByRole('link', { name: /À toi la gloire/ }).getAttribute('href')).toBe('/chansons/a-toi-la-gloire')
  })

  it('chant du jour : extrait, lien vers les paroles, écoute', () => {
    render(<ChantDuJourCard chantDuJour={{ chanson, extrait: ['À toi la gloire, ô Ressuscité !'], choisiParAdmin: true }} />)
    expect(screen.getByText('À toi la gloire, ô Ressuscité !')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Lire les paroles' }).getAttribute('href')).toBe('/chansons/a-toi-la-gloire')
    fireEvent.click(screen.getByRole('button', { name: 'Écouter À toi la gloire' }))
    expect(player.playTrack).toHaveBeenCalledWith(expect.objectContaining({ id: 7, slug: 'a-toi-la-gloire' }))
  })

  it('moments : tuiles vers /moments/[slug] avec le nombre de chants', () => {
    render(<MomentsGrid moments={[{ value: 'culte_dimanche', count: 3 }, { value: 'mariage', count: 1 }]} />)
    expect(screen.getByRole('link', { name: /Culte du dimanche.*3 chants/ }).getAttribute('href')).toBe('/moments/culte-du-dimanche')
    expect(screen.getByRole('link', { name: /Mariage.*1 chant$/ })).toBeTruthy()
  })
})

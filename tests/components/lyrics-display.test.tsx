// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'

const { player } = vi.hoisted(() => ({
  player: {
    currentTrack: null as null | { id: number },
    currentTime: 0, duration: 0, isPlaying: false,
    playTrack: vi.fn(), seekTo: vi.fn(),
  },
}))
vi.mock('@/components/providers/MusicPlayerProvider', () => ({
  useMusicPlayer: () => player,
  // BUG-14 : la progression vient désormais d'un contexte séparé
  usePlayerProgress: () => player.currentTime ?? 0,
}))

import LyricsDisplay from '@/components/shared/LyricsDisplay'

const chanson = {
  id_chanson: 7, slug: 'a-toi-la-gloire', titre: 'À toi la gloire', youtube_url: 'https://youtu.be/x',
  artiste: { nom: 'Chorale', slug: 'chorale' }, album: null,
}
const synced = [
  { timestamp: 0, time: '[00:00]', text: 'À toi la gloire' },
  { timestamp: 5, time: '[00:05]', text: 'Ô Ressuscité' },
  { timestamp: 10, time: '[00:10]', text: 'À toi la victoire' },
]

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn()
  Object.assign(player, { currentTrack: null, currentTime: 0, duration: 0, isPlaying: false })
})
afterEach(cleanup)

describe('paroles de la page chanson (UI-18)', () => {
  it('non synchronisées : texte simple, aucune ligne mise en avant ni cliquable', () => {
    const plain = synced.map(l => ({ ...l, timestamp: -1 }))
    render(<LyricsDisplay lyrics={plain} chanson={chanson} />)
    expect(screen.getByText('Ô Ressuscité')).toBeTruthy()
    expect(document.querySelector('[aria-current="true"]')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Ô Ressuscité' })).toBeNull()
  })

  it('chanson en lecture : la ligne en cours est mise en avant', () => {
    Object.assign(player, { currentTrack: { id: 7 }, currentTime: 6, duration: 100, isPlaying: true })
    render(<LyricsDisplay lyrics={synced} chanson={chanson} />)
    expect(screen.getByText('Ô Ressuscité').closest('li')?.getAttribute('aria-current')).toBe('true')
  })

  it('toucher une ligne lance la chanson à partir de ce passage', () => {
    render(<LyricsDisplay lyrics={synced} chanson={chanson} />)
    fireEvent.click(screen.getByRole('button', { name: 'À toi la victoire' }))
    expect(player.playTrack).toHaveBeenCalledWith(expect.objectContaining({ id: 7, slug: 'a-toi-la-gloire' }))
  })

  it('A+ agrandit le texte', () => {
    render(<LyricsDisplay lyrics={synced} chanson={chanson} />)
    const list = screen.getByText('Ô Ressuscité').closest('ol') as HTMLOListElement
    const before = parseInt(list.style.fontSize, 10)
    fireEvent.click(screen.getByRole('button', { name: 'Agrandir le texte' }))
    expect(parseInt(list.style.fontSize, 10)).toBeGreaterThan(before)
  })
})

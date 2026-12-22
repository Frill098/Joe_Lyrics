// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react'

const { player } = vi.hoisted(() => {
  const queue = [
    { id: 1, titre: 'À toi la gloire', artiste: 'Chorale', artisteSlug: 'chorale', slug: 'a-toi-la-gloire', youtube_url: 'y1', image_url: null },
    { id: 2, titre: 'Grand Dieu', artiste: 'Chorale', artisteSlug: 'chorale', slug: 'grand-dieu', youtube_url: 'y2', image_url: null },
  ]
  return {
    player: {
      currentTrack: queue[0], queue, isPlaying: true, currentTime: 5, duration: 200, volume: 0.8, isMuted: false,
      isShuffled: false, repeatMode: 'none', playerError: null as string | null,
      togglePlay: vi.fn(), nextTrack: vi.fn(), prevTrack: vi.fn(), seekTo: vi.fn(), playTrack: vi.fn(),
      setVolume: vi.fn(), toggleMute: vi.fn(), toggleShuffle: vi.fn(), toggleRepeat: vi.fn(), stopPlayer: vi.fn(),
    },
  }
})

vi.mock('@/components/providers/MusicPlayerProvider', () => ({
  useMusicPlayer: () => player,
  // BUG-14 : la progression vient désormais d'un contexte séparé
  usePlayerProgress: () => player.currentTime ?? 0,
}))

import MiniPlayer from '@/components/player/MiniPlayer'
import FullScreenPlayer from '@/components/player/FullScreenPlayer'
import DesktopPlayerBar from '@/components/player/DesktopPlayerBar'

const LYRICS = JSON.stringify([
  { timestamp: 0, text: 'À toi la gloire, ô Ressuscité !' },
  { timestamp: 4, text: 'À toi la victoire pour l’éternité !' },
  { timestamp: 9, text: 'Brillant de lumière, l’ange est descendu' },
])

beforeEach(() => {
  vi.clearAllMocks()
  player.isPlaying = true
  player.currentTime = 5
  vi.stubGlobal('fetch', vi.fn(async () =>
    new Response(JSON.stringify({ success: true, data: { lyrics_synchronises: LYRICS } }), { status: 200 })
  ))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('mini-lecteur mobile (UI-13)', () => {
  it('titre, artiste, pause et progression', () => {
    render(<MiniPlayer onOpen={vi.fn()} />)
    expect(screen.getByText('À toi la gloire')).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('5')
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(player.togglePlay).toHaveBeenCalled()
  })

  it('toucher le titre ouvre le lecteur plein écran', () => {
    const onOpen = vi.fn()
    render(<MiniPlayer onOpen={onOpen} />)
    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le lecteur/ }))
    expect(onOpen).toHaveBeenCalled()
  })
})

describe('lecteur plein écran (UI-13)', () => {
  it('onglet Paroles par défaut, ligne en cours mise en avant', async () => {
    render(<FullScreenPlayer onClose={vi.fn()} actions={null} />)
    expect(screen.getByRole('dialog', { name: 'Lecteur' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Paroles' }).getAttribute('aria-selected')).toBe('true')
    const active = await screen.findByText('À toi la victoire pour l’éternité !')
    expect(active.closest('li')?.getAttribute('aria-current')).toBe('true')
    expect(fetch).toHaveBeenCalledWith('/api/chansons/a-toi-la-gloire', expect.anything())
  })

  it('onglet À suivre : toucher un titre le lance avec la file', () => {
    render(<FullScreenPlayer onClose={vi.fn()} actions={null} />)
    fireEvent.click(screen.getByRole('tab', { name: 'À suivre' }))
    const list = screen.getByRole('list', { name: 'File d’attente' })
    fireEvent.click(within(list).getByRole('button', { name: /Grand Dieu/ }))
    expect(player.playTrack).toHaveBeenCalledWith(player.queue[1], player.queue)
  })

  it('fermeture : bouton et touche Échap', () => {
    const onClose = vi.fn()
    render(<FullScreenPlayer onClose={onClose} actions={null} />)
    fireEvent.click(screen.getByRole('button', { name: 'Fermer le lecteur' }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('glisser vers le bas ferme, un petit glissement non', () => {
    const onClose = vi.fn()
    render(<FullScreenPlayer onClose={onClose} actions={null} />)
    const handle = screen.getByTestId('player-drag-zone')
    const swipe = (distance: number) => {
      fireEvent.touchStart(handle, { touches: [{ clientY: 100 }] })
      fireEvent.touchMove(handle, { touches: [{ clientY: 100 + distance }] })
      fireEvent.touchEnd(handle)
    }
    swipe(40)
    expect(onClose).not.toHaveBeenCalled()
    swipe(160)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

describe('barre de lecture PC (UI-13)', () => {
  it('lien vers la chanson et lecture/pause', () => {
    render(<DesktopPlayerBar actions={null} />)
    expect(screen.getByRole('link', { name: 'À toi la gloire' }).getAttribute('href')).toBe('/chansons/a-toi-la-gloire')
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(player.togglePlay).toHaveBeenCalled()
  })
})

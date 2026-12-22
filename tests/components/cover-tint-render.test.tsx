// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

const { player } = vi.hoisted(() => ({
  player: {
    currentTrack: null as null | Record<string, unknown>,
    queue: [], isPlaying: false, currentTime: 0, duration: 100, volume: 1, isMuted: false,
    isShuffled: false, repeatMode: 'none', playerError: null,
    togglePlay: vi.fn(), nextTrack: vi.fn(), prevTrack: vi.fn(), seekTo: vi.fn(), playTrack: vi.fn(),
    toggleShuffle: vi.fn(), toggleRepeat: vi.fn(), stopPlayer: vi.fn(),
  },
}))
vi.mock('@/components/providers/MusicPlayerProvider', () => ({
  useMusicPlayer: () => player,
  // BUG-14 : la progression vient désormais d'un contexte séparé
  usePlayerProgress: () => player.currentTime ?? 0,
}))

import FullScreenPlayer from '@/components/player/FullScreenPlayer'

const track = (couleur: string | null) => ({
  id: 1, titre: 'Siyin', artiste: 'A', artisteSlug: 'a', slug: 'siyin', youtube_url: 'y', image_url: null, couleur,
})

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ data: { lyrics_synchronises: null } }))))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('lecteur plein écran teinté par la pochette (UI-23)', () => {
  it('piste avec couleur → fond teinté (variable --cover)', () => {
    player.currentTrack = track('#C2512B')
    render(<FullScreenPlayer onClose={vi.fn()} actions={null} />)
    const dialog = screen.getByRole('dialog', { name: 'Lecteur' })
    expect(dialog.className).toContain('cover-tint')
    expect(dialog.style.getPropertyValue('--cover')).toBe('#C2512B')
  })

  it.each([null, 'rouge; background:url(x)'])('couleur absente ou invalide (%s) → fond du thème', couleur => {
    player.currentTrack = track(couleur)
    render(<FullScreenPlayer onClose={vi.fn()} actions={null} />)
    const dialog = screen.getByRole('dialog', { name: 'Lecteur' })
    expect(dialog.className).toContain('bg-page')
    expect(dialog.style.getPropertyValue('--cover')).toBe('')
  })
})

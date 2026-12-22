// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'

const { player } = vi.hoisted(() => ({
  player: {
    currentTrack: null as null | { id: number },
    currentTime: 0, duration: 100, isPlaying: false,
    playTrack: vi.fn(), seekTo: vi.fn(), togglePlay: vi.fn(),
  },
}))
vi.mock('@/components/providers/MusicPlayerProvider', () => ({
  useMusicPlayer: () => player,
  // BUG-14 : la progression vient désormais d'un contexte séparé
  usePlayerProgress: () => player.currentTime ?? 0,
}))

import LyricsDisplay from '@/components/shared/LyricsDisplay'
import ChoirMode from '@/components/lyrics/ChoirMode'

const chanson = {
  id_chanson: 7, slug: 'a-toi-la-gloire', titre: 'À toi la gloire', youtube_url: 'https://youtu.be/x',
  artiste: { nom: 'Chorale', slug: 'chorale' }, album: null,
}
const line = (timestamp: number, text: string) => ({ timestamp, time: '', text })
const synced = [line(0, 'À toi la gloire'), line(5, 'Ô Ressuscité'), line(10, 'À toi la victoire')]
const stanzas = [line(-1, 'Couplet 1 a'), line(-1, 'Couplet 1 b'), line(-1, ''), line(-1, 'Refrain a'), line(-1, ''), line(-1, 'Couplet 2 a')]

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn()
  Object.assign(player, { currentTrack: null, currentTime: 0, isPlaying: false })
})
afterEach(cleanup)

describe('paroles en plein écran (UI-19)', () => {
  it('s’ouvre depuis la page, met en avant la ligne en cours, se ferme (bouton, Échap)', () => {
    Object.assign(player, { currentTrack: { id: 7 }, currentTime: 6, isPlaying: true })
    render(<LyricsDisplay lyrics={synced} chanson={chanson} />)
    fireEvent.click(screen.getByRole('button', { name: /Plein écran/ }))
    const dialog = screen.getByRole('dialog', { name: 'Paroles de À toi la gloire' })
    expect(dialog.querySelector('[aria-current="true"]')?.textContent).toBe('Ô Ressuscité')
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Quitter le plein écran' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Plein écran/ }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('mode chorale (UI-20)', () => {
  it('lecture synchronisée : ligne en cours en très grand, ligne suivante en dessous', () => {
    render(<ChoirMode title="À toi la gloire" lines={synced} activeLine={1} onClose={vi.fn()} />)
    expect(screen.getByText('Ô Ressuscité')).toBeTruthy()
    expect(screen.getByText('À toi la victoire')).toBeTruthy()
    expect(screen.queryByText('À toi la gloire', { selector: 'p.font-bold' })).toBeNull()
  })

  it('sans lecture : une strophe à la fois (boutons et flèches du clavier)', () => {
    render(<ChoirMode title="T" lines={stanzas} activeLine={-1} onClose={vi.fn()} />)
    expect(screen.getByText('Couplet 1 b')).toBeTruthy()
    expect(screen.getByText('Strophe 1 / 3')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Strophe suivante' }))
    expect(screen.getByText('Refrain a')).toBeTruthy()
    expect(screen.queryByText('Couplet 1 a')).toBeNull()

    fireEvent.keyDown(document, { key: 'ArrowRight' })
    expect(screen.getByText('Couplet 2 a')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Strophe suivante' }) as HTMLButtonElement).disabled).toBe(true)

    fireEvent.keyDown(document, { key: 'ArrowLeft' })
    expect(screen.getByText('Strophe 2 / 3')).toBeTruthy()
  })

  it('Échap ou bouton : quitte le mode chorale', () => {
    const onClose = vi.fn()
    render(<ChoirMode title="T" lines={stanzas} activeLine={-1} onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(screen.getByRole('button', { name: 'Quitter le mode chorale' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})

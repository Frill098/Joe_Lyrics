// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

const { playerState, barModuleLoads } = vi.hoisted(() => ({
  playerState: { currentTrack: null as null | { id: number } },
  barModuleLoads: { count: 0 },
}))

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
vi.mock('@/components/ui/ThemeToggle', () => ({ default: () => null }))
vi.mock('@/components/providers/MusicPlayerProvider', () => ({ useMusicPlayer: () => playerState }))
vi.mock('@/components/player/GlobalMusicBar', () => {
  barModuleLoads.count++
  return { default: () => <div>Lecteur</div> }
})

import GlobalChrome from '@/components/layout/GlobalChrome'

beforeEach(() => {
  playerState.currentTrack = null
})
afterEach(cleanup)

describe('lecteur chargé à la demande (UI-09)', () => {
  it('aucune lecture en cours → le module du lecteur (YouTube) n’est pas chargé', async () => {
    render(<GlobalChrome />)
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(screen.queryByText('Lecteur')).toBeNull()
    expect(barModuleLoads.count).toBe(0)
  })

  it('première lecture → le lecteur est chargé puis affiché', async () => {
    playerState.currentTrack = { id: 1 }
    render(<GlobalChrome />)
    expect(await screen.findByText('Lecteur')).toBeTruthy()
    expect(barModuleLoads.count).toBe(1)
  })
})

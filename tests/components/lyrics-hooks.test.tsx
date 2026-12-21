// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { renderHook, act, render, cleanup, fireEvent } from '@testing-library/react'
import { useRef } from 'react'
import { useLyricsFontSize } from '@/components/lyrics/useLyricsFontSize'
import { useWakeLock } from '@/components/lyrics/useWakeLock'
import { useLyricsFollow } from '@/components/lyrics/useLyricsFollow'
import { LYRICS_SIZES, DEFAULT_LYRICS_SIZE_INDEX, LYRICS_SIZE_STORAGE_KEY } from '@/lib/lyrics-size'

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('useLyricsFontSize (UI-17)', () => {
  it('A+ / A− changent la taille et la mémorisent', () => {
    const { result } = renderHook(() => useLyricsFontSize())
    expect(result.current.size).toBe(LYRICS_SIZES[DEFAULT_LYRICS_SIZE_INDEX])
    act(() => result.current.increase())
    expect(result.current.size).toBe(LYRICS_SIZES[DEFAULT_LYRICS_SIZE_INDEX + 1])
    expect(localStorage.getItem(LYRICS_SIZE_STORAGE_KEY)).toBe(String(DEFAULT_LYRICS_SIZE_INDEX + 1))
    act(() => result.current.decrease())
    act(() => result.current.decrease())
    expect(result.current.size).toBe(LYRICS_SIZES[DEFAULT_LYRICS_SIZE_INDEX - 1])
  })

  it('reprend la taille mémorisée ; bornes signalées', () => {
    localStorage.setItem(LYRICS_SIZE_STORAGE_KEY, String(LYRICS_SIZES.length - 1))
    const { result } = renderHook(() => useLyricsFontSize())
    expect(result.current.size).toBe(LYRICS_SIZES[LYRICS_SIZES.length - 1])
    expect(result.current.canIncrease).toBe(false)
  })

  it('stockage indisponible (navigation privée) : fonctionne quand même', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqué') })
    const { result } = renderHook(() => useLyricsFontSize())
    expect(() => act(() => result.current.increase())).not.toThrow()
    vi.restoreAllMocks()
  })
})

describe('useWakeLock (UI-17)', () => {
  it('écran gardé allumé pendant la lecture, relâché à la pause', async () => {
    const release = vi.fn(async () => undefined)
    const request = vi.fn(async () => ({ release, addEventListener: vi.fn() }))
    vi.stubGlobal('navigator', { ...navigator, wakeLock: { request } })
    const { rerender } = renderHook(({ on }) => useWakeLock(on), { initialProps: { on: true } })
    await act(async () => {})
    expect(request).toHaveBeenCalledWith('screen')
    rerender({ on: false })
    await act(async () => {})
    expect(release).toHaveBeenCalled()
  })

  it('navigateur sans Wake Lock : aucun plantage', () => {
    vi.stubGlobal('navigator', { ...navigator, wakeLock: undefined })
    expect(() => renderHook(() => useWakeLock(true))).not.toThrow()
  })
})

describe('useLyricsFollow (UI-17)', () => {
  function Lyrics({ active }: { active: number }) {
    const ref = useRef<HTMLDivElement>(null)
    const { paused, resume } = useLyricsFollow({ activeLine: active, enabled: true, containerRef: ref })
    return (
      <div ref={ref} data-testid="zone">
        {[0, 1, 2].map(i => <p key={i} data-line={i}>ligne {i}</p>)}
        {paused && <button type="button" onClick={resume}>Revenir à la ligne en cours</button>}
      </div>
    )
  }

  it('suit la ligne active, se met en pause quand l’utilisateur fait défiler, reprend au bouton', () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const { rerender, getByTestId, getByRole, queryByRole } = render(<Lyrics active={0} />)
    expect(scrollIntoView).toHaveBeenCalledTimes(1)

    fireEvent.wheel(getByTestId('zone'))
    rerender(<Lyrics active={1} />)
    expect(scrollIntoView).toHaveBeenCalledTimes(1)

    fireEvent.click(getByRole('button', { name: 'Revenir à la ligne en cours' }))
    expect(scrollIntoView).toHaveBeenCalledTimes(2)
    expect(queryByRole('button', { name: 'Revenir à la ligne en cours' })).toBeNull()
  })
})

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { LyricLine } from '@/lib/lyrics-parser'
import { splitStanzas } from '@/lib/lyrics-stanzas'
import { useWakeLock } from '@/components/lyrics/useWakeLock'

const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'])
const PREVIOUS_KEYS = new Set(['ArrowLeft', 'ArrowUp', 'PageUp'])

interface ChoirModeProps {
  title: string
  lines: readonly LyricLine[]
  /** Ligne en cours si la chanson est en lecture avec des paroles synchronisées, sinon -1 */
  activeLine: number
  onClose: () => void
}

/** Le verrou paysage n'existe que sur certains navigateurs (Android, en plein écran) */
type LockableOrientation = ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> }

/**
 * Mode chorale / projection : plein écran, texte géant, paysage si possible, écran allumé.
 * En lecture synchronisée : ligne en cours + ligne suivante. Sinon : une strophe à la fois
 * (boutons, flèches du clavier, toucher la moitié gauche / droite de l'écran).
 */
export default function ChoirMode({ title, lines, activeLine, onClose }: ChoirModeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const stanzas = useMemo(() => splitStanzas(lines), [lines])
  const [stanzaIndex, setStanzaIndex] = useState(0)
  useWakeLock(true)

  const live = activeLine >= 0
  const nextLine = live ? lines.slice(activeLine + 1).find(line => line.text.trim() !== '') : undefined

  const goTo = useCallback(
    (delta: number) => setStanzaIndex(index => Math.min(Math.max(0, index + delta), Math.max(0, stanzas.length - 1))),
    [stanzas.length]
  )

  // Plein écran du navigateur + paysage (si disponibles) ; sortie du plein écran (Échap, geste) = fermeture
  useEffect(() => {
    const root = rootRef.current
    let entered = false
    const onFullscreenChange = () => {
      if (entered && !document.fullscreenElement) onClose()
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    // iPhone (Safari) : pas de plein écran d'élément → l'affichage reste en surimpression plein écran
    const request = root?.requestFullscreen ? root.requestFullscreen() : undefined
    request
      ?.then(() => {
        entered = true
        const orientation = screen.orientation as LockableOrientation | undefined
        return orientation?.lock?.('landscape')
      })
      .catch(error => console.info('[mode chorale] plein écran ou paysage indisponible', error))
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(error => console.info('[mode chorale] sortie du plein écran', error))
      }
    }
  }, [onClose])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return onClose()
      if (live) return
      if (NEXT_KEYS.has(event.key)) { event.preventDefault(); goTo(1) }
      if (PREVIOUS_KEYS.has(event.key)) { event.preventDefault(); goTo(-1) }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [goTo, live, onClose])

  const stanza = stanzas[stanzaIndex] ?? []

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Mode chorale : ${title}`}
      className="fixed inset-0 z-modal bg-page text-fg flex flex-col select-none"
    >
      <div className="shrink-0 flex items-center justify-between px-3 py-2">
        <p className="truncate text-sm font-semibold text-fg-muted">{title}</p>
        <button type="button" onClick={onClose} aria-label="Quitter le mode chorale" className="min-w-[44px] min-h-[44px] flex items-center justify-center">
          <X size={26} aria-hidden="true" />
        </button>
      </div>

      {live ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-[4vmin] px-[5vw] text-center">
          <p aria-live="polite" className="font-bold leading-tight text-accent-ink" style={{ fontSize: 'clamp(2rem, 8vmin, 7rem)' }}>
            {lines[activeLine]?.text}
          </p>
          {nextLine && (
            <p className="font-semibold leading-tight text-fg-muted" style={{ fontSize: 'clamp(1.25rem, 4.5vmin, 3.5rem)' }}>
              {nextLine.text}
            </p>
          )}
        </div>
      ) : (
        <>
          {/* Toucher la moitié gauche : strophe précédente ; la moitié droite : suivante */}
          <div className="relative flex-1 flex items-center justify-center px-[5vw] text-center">
            <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => goTo(-1)} className="absolute inset-y-0 left-0 w-1/2" />
            <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => goTo(1)} className="absolute inset-y-0 right-0 w-1/2" />
            <div aria-live="polite" className="relative pointer-events-none font-bold leading-snug" style={{ fontSize: 'clamp(1.75rem, 6.5vmin, 5.5rem)' }}>
              {stanza.map(line => (
                <p key={line.index}>{line.text}</p>
              ))}
            </div>
          </div>
          <div className="shrink-0 flex items-center justify-center gap-6 py-3">
            <button type="button" onClick={() => goTo(-1)} disabled={stanzaIndex === 0} aria-label="Strophe précédente" className="min-w-[56px] min-h-[56px] rounded-full bg-subtle flex items-center justify-center disabled:opacity-30">
              <ChevronLeft size={28} aria-hidden="true" />
            </button>
            <p className="text-sm tabular-nums text-fg-muted">
              Strophe {Math.min(stanzaIndex + 1, stanzas.length)} / {stanzas.length}
            </p>
            <button type="button" onClick={() => goTo(1)} disabled={stanzaIndex >= stanzas.length - 1} aria-label="Strophe suivante" className="min-w-[56px] min-h-[56px] rounded-full bg-subtle flex items-center justify-center disabled:opacity-30">
              <ChevronRight size={28} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  )
}

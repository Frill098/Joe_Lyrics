'use client'

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import Link from 'next/link'
import { ChevronDown, X } from 'lucide-react'
import { useMusicPlayer, usePlayerProgress } from '@/components/providers/MusicPlayerProvider'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import PlayerLyrics from '@/components/player/PlayerLyrics'
import QueueList from '@/components/player/QueueList'
import { SeekSlider, TransportControls } from '@/components/player/controls'
import { cn } from '@/lib/utils'
import { coverStyle } from '@/lib/cover-tint'

/** Distance (px) de glissement vers le bas au-delà de laquelle le lecteur se ferme */
const SWIPE_CLOSE_DISTANCE = 100

type Tab = 'paroles' | 'suivre'

interface FullScreenPlayerProps {
  onClose: () => void
  /** Actions de la piste (favori, ajout à une playlist) */
  actions: ReactNode
}

/**
 * Lecteur plein écran mobile : onglets Paroles / À suivre, commandes en bas.
 * Se ferme par le bouton, la touche Échap ou en glissant l'en-tête vers le bas.
 */
export default function FullScreenPlayer({ onClose, actions }: FullScreenPlayerProps) {
  const { currentTrack, playerError, nextTrack, stopPlayer } = useMusicPlayer()
  const currentTime = usePlayerProgress()
  const [tab, setTab] = useState<Tab>('paroles')
  const [dragOffset, setDragOffset] = useState(0)
  const dragStart = useRef<number | null>(null)
  const dragDistance = useRef(0)

  // Échap ferme ; la page derrière ne défile plus pendant l'ouverture
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  if (!currentTrack) return null

  const onTouchStart = (event: TouchEvent) => {
    dragStart.current = event.touches[0].clientY
    dragDistance.current = 0
  }
  const onTouchMove = (event: TouchEvent) => {
    if (dragStart.current === null) return
    dragDistance.current = Math.max(0, event.touches[0].clientY - dragStart.current)
    setDragOffset(dragDistance.current)
  }
  const onTouchEnd = () => {
    const shouldClose = dragDistance.current > SWIPE_CLOSE_DISTANCE
    dragStart.current = null
    dragDistance.current = 0
    setDragOffset(0)
    if (shouldClose) onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lecteur"
      className={`lg:hidden fixed inset-0 z-modal flex flex-col pt-safe pb-safe animate-fade-in ${coverStyle(currentTrack.couleur) ? 'cover-tint' : 'bg-page'}`}
      style={{
        ...coverStyle(currentTrack.couleur),
        transform: dragOffset ? `translateY(${dragOffset}px)` : undefined,
        transition: dragOffset ? 'none' : 'transform 0.2s ease',
      }}
    >
      {/* Zone de glissement : poignée + en-tête */}
      <div
        data-testid="player-drag-zone"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="shrink-0 touch-none"
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
        <div className="flex items-center justify-between px-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le lecteur"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-fg"
          >
            <ChevronDown size={28} aria-hidden="true" />
          </button>
          <div role="tablist" aria-label="Vue du lecteur" className="flex gap-1 p-1 rounded-full bg-subtle">
            {([['paroles', 'Paroles'], ['suivre', 'À suivre']] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  'h-9 px-4 rounded-full text-sm font-semibold transition-colors',
                  tab === id ? 'bg-fg text-page' : 'text-fg-muted'
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => { stopPlayer(); onClose() }}
            aria-label="Arrêter la lecture"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-fg-muted"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {/* Piste en cours */}
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="w-14 h-14 shrink-0 rounded-lg overflow-hidden">
            <ImageWithFallback sizes="56px" src={currentTrack.image_url} alt="" type="chanson" className="w-full h-full object-cover" iconSize={22} />
          </span>
          <div className="flex-1 min-w-0">
            <Link href={`/chansons/${currentTrack.slug}`} onClick={onClose} className="block truncate text-lg font-bold text-fg">
              {currentTrack.titre}
            </Link>
            <Link href={`/artistes/${currentTrack.artisteSlug}`} onClick={onClose} className="block truncate text-sm text-fg-muted">
              {currentTrack.artiste}
            </Link>
          </div>
          <div className="flex items-center">{actions}</div>
        </div>
      </div>

      {/* Contenu de l'onglet (défile seul) */}
      <div role="tabpanel" aria-label={tab === 'paroles' ? 'Paroles' : 'À suivre'} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {tab === 'paroles'
          ? <PlayerLyrics slug={currentTrack.slug} currentTime={currentTime} />
          : <QueueList className="py-2" />}
      </div>

      {/* Commandes */}
      <div className="shrink-0 px-4 pt-3 pb-5 border-t border-line flex flex-col gap-3">
        {playerError && (
          <p role="alert" className="rounded-lg px-3 py-2 text-xs text-center font-medium bg-danger text-danger-contrast">
            {playerError} — <button type="button" onClick={nextTrack} className="underline">Piste suivante</button>
          </p>
        )}
        <SeekSlider />
        <TransportControls size="lg" />
      </div>
    </div>
  )
}

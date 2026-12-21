'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ListMusic, Mic2, Volume2, VolumeX, X } from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import QueueList from '@/components/player/QueueList'
import { SeekSlider, TransportControls } from '@/components/player/controls'
import { cn } from '@/lib/utils'

const ICON_BUTTON = 'min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors'

/** Barre de lecture PC (≥ 1024 px), pleine largeur en bas de l'écran */
export default function DesktopPlayerBar({ actions }: { actions: ReactNode }) {
  const { currentTrack, volume, isMuted, setVolume, toggleMute, stopPlayer, playerError, nextTrack } = useMusicPlayer()
  const [showQueue, setShowQueue] = useState(false)
  if (!currentTrack) return null

  return (
    <div className="hidden lg:block fixed bottom-0 left-0 right-0 z-player animate-fade-in">
      {showQueue && (
        <div className="absolute bottom-full right-4 mb-2 w-[360px] max-h-[400px] overflow-y-auto theme-card shadow-[var(--shadow-modal)]">
          <p className="sticky top-0 bg-surface px-4 py-3 border-b border-line text-sm font-semibold text-fg">File d’attente</p>
          <QueueList />
        </div>
      )}
      {playerError && (
        <p role="alert" className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 rounded-lg px-4 py-2 text-xs font-medium bg-danger text-danger-contrast">
          {playerError} — <button type="button" onClick={nextTrack} className="underline">Piste suivante</button>
        </p>
      )}

      <div className="h-20 px-4 bg-surface border-t border-line grid grid-cols-[1fr_minmax(0,2fr)_1fr] items-center gap-6">
        {/* Piste en cours */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-14 h-14 shrink-0 rounded-lg overflow-hidden">
            <ImageWithFallback sizes="56px" src={currentTrack.image_url} alt="" type="chanson" className="w-full h-full object-cover" iconSize={20} />
          </span>
          <div className="min-w-0">
            <Link href={`/chansons/${currentTrack.slug}`} className="block truncate text-sm font-semibold text-fg hover:underline">
              {currentTrack.titre}
            </Link>
            <Link href={`/artistes/${currentTrack.artisteSlug}`} className="block truncate text-xs text-fg-muted hover:underline">
              {currentTrack.artiste}
            </Link>
          </div>
          <div className="flex items-center shrink-0">{actions}</div>
        </div>

        {/* Commandes centrales */}
        <div className="flex flex-col items-center gap-1 min-w-0">
          <TransportControls size="md" />
          <SeekSlider className="w-full max-w-xl" />
        </div>

        {/* Paroles, file d'attente, volume, arrêt */}
        <div className="flex items-center justify-end gap-1 text-fg-muted">
          <Link
            href={`/chansons/${currentTrack.slug}`}
            aria-label="Paroles de la chanson"
            title="Paroles"
            className={cn(ICON_BUTTON, 'hover:text-fg')}
          >
            <Mic2 size={18} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setShowQueue(open => !open)}
            aria-label="File d’attente"
            aria-expanded={showQueue}
            className={cn(ICON_BUTTON, showQueue ? 'text-accent-ink' : 'hover:text-fg')}
          >
            <ListMusic size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Rétablir le son' : 'Couper le son'}
            className={cn(ICON_BUTTON, 'hover:text-fg')}
          >
            {isMuted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={event => setVolume(Number(event.target.value))}
            aria-label="Volume"
            className="w-24 h-1 accent-accent cursor-pointer"
          />
          <button type="button" onClick={stopPlayer} aria-label="Fermer le lecteur" className={cn(ICON_BUTTON, 'hover:text-fg')}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

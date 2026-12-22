'use client'

import { useMusicPlayer, usePlayerProgress } from '@/components/providers/MusicPlayerProvider'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import { PlayPauseButton } from '@/components/player/controls'

/**
 * Mini-lecteur mobile, collé au-dessus des onglets : pochette, titre, lecture/pause, progression fine.
 * Toucher la pochette ou le titre ouvre le lecteur plein écran.
 */
export default function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const { currentTrack, duration, playerError, nextTrack } = useMusicPlayer()
  const currentTime = usePlayerProgress()
  if (!currentTrack) return null
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="lg:hidden fixed left-0 right-0 bottom-safe-nav z-player px-2 pb-2 animate-fade-in">
      {playerError && (
        <p role="alert" className="mb-1 rounded-lg px-3 py-1.5 text-xs text-center font-medium bg-danger text-danger-contrast">
          {playerError} —{' '}
          <button type="button" onClick={nextTrack} className="underline">Piste suivante</button>
        </p>
      )}
      <div className="relative h-[60px] rounded-xl bg-subtle border border-line shadow-[var(--shadow-hover)] overflow-hidden flex items-center gap-3 pl-2 pr-1">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Ouvrir le lecteur : ${currentTrack.titre}`}
          className="flex-1 min-w-0 h-full flex items-center gap-3 text-left"
        >
          <span className="w-11 h-11 shrink-0 rounded-lg overflow-hidden">
            <ImageWithFallback
              sizes="44px"
              src={currentTrack.image_url}
              alt=""
              type="chanson"
              className="w-full h-full object-cover"
              iconSize={18}
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-fg">{currentTrack.titre}</span>
            <span className="block truncate text-xs text-fg-muted">{currentTrack.artiste}</span>
          </span>
        </button>
        <span className="p-1">
          <PlayPauseButton size="md" />
        </span>
        <div
          role="progressbar"
          aria-label="Progression"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          className="absolute left-0 right-0 bottom-0 h-0.5 bg-line"
        >
          <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

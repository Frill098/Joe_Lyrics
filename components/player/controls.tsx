'use client'

import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1 } from 'lucide-react'
import { useMusicPlayer, usePlayerProgress } from '@/components/providers/MusicPlayerProvider'
import { cn } from '@/lib/utils'

export function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  const m = Math.floor(safe / 60)
  const s = Math.floor(safe % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** Bouton lecture/pause (fond accent) */
export function PlayPauseButton({ size }: { size: 'md' | 'lg' }) {
  const { isPlaying, togglePlay } = useMusicPlayer()
  const Icon = isPlaying ? Pause : Play
  return (
    <button
      type="button"
      onClick={togglePlay}
      aria-label={isPlaying ? 'Pause' : 'Lecture'}
      className={cn(
        'shrink-0 rounded-full bg-accent text-accent-contrast flex items-center justify-center transition-transform active:scale-95',
        size === 'lg' ? 'w-16 h-16' : 'w-11 h-11'
      )}
    >
      <Icon size={size === 'lg' ? 28 : 18} className={isPlaying ? '' : 'ml-0.5'} fill="currentColor" aria-hidden="true" />
    </button>
  )
}

const ICON_BUTTON = 'shrink-0 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors'

/** Aléatoire, précédent, lecture/pause, suivant, répétition */
export function TransportControls({ size }: { size: 'md' | 'lg' }) {
  const { isShuffled, repeatMode, toggleShuffle, toggleRepeat, prevTrack, nextTrack } = useMusicPlayer()
  const small = size === 'lg' ? 22 : 16
  const big = size === 'lg' ? 28 : 20
  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat
  return (
    <div className={cn('flex items-center', size === 'lg' ? 'justify-between w-full' : 'gap-2')}>
      <button
        type="button"
        onClick={toggleShuffle}
        aria-label="Lecture aléatoire"
        aria-pressed={isShuffled}
        className={cn(ICON_BUTTON, isShuffled ? 'text-accent-ink' : 'text-fg-muted hover:text-fg')}
      >
        <Shuffle size={small} aria-hidden="true" />
      </button>
      <button type="button" onClick={prevTrack} aria-label="Précédent" className={cn(ICON_BUTTON, 'text-fg')}>
        <SkipBack size={big} fill="currentColor" aria-hidden="true" />
      </button>
      <PlayPauseButton size={size} />
      <button type="button" onClick={nextTrack} aria-label="Suivant" className={cn(ICON_BUTTON, 'text-fg')}>
        <SkipForward size={big} fill="currentColor" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={toggleRepeat}
        aria-label={repeatMode === 'one' ? 'Répéter ce titre' : 'Répéter'}
        aria-pressed={repeatMode !== 'none'}
        className={cn(ICON_BUTTON, repeatMode !== 'none' ? 'text-accent-ink' : 'text-fg-muted hover:text-fg')}
      >
        <RepeatIcon size={small} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Curseur de position (clavier et toucher) avec temps écoulé / durée */
export function SeekSlider({ className }: { className?: string }) {
  const { duration, seekTo } = useMusicPlayer()
  const currentTime = usePlayerProgress()
  return (
    <div className={cn('flex items-center gap-3 text-xs tabular-nums text-fg-faint', className)}>
      <span className="w-10 text-right">{formatTime(currentTime)}</span>
      <input
        type="range"
        min={0}
        max={duration || 0}
        step={1}
        value={Math.min(currentTime, duration || 0)}
        onChange={event => seekTo(Number(event.target.value))}
        aria-label="Position de lecture"
        aria-valuetext={`${formatTime(currentTime)} sur ${formatTime(duration)}`}
        className="flex-1 h-1 accent-accent cursor-pointer"
      />
      <span className="w-10">{formatTime(duration)}</span>
    </div>
  )
}

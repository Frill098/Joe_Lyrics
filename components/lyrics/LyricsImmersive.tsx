'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { LyricLine } from '@/lib/lyrics-parser'
import LyricsLines from '@/components/lyrics/LyricsLines'
import { FontSizeButtons, ResumeFollowButton } from '@/components/lyrics/LyricsControls'
import { useLyricsFontSize } from '@/components/lyrics/useLyricsFontSize'
import { useLyricsFollow } from '@/components/lyrics/useLyricsFollow'
import { useWakeLock } from '@/components/lyrics/useWakeLock'
import { PlayPauseButton, SeekSlider } from '@/components/player/controls'
import { coverStyle } from '@/lib/cover-tint'

/** Écart de taille entre la page et le plein écran (texte plus grand en mode immersif) */
const IMMERSIVE_SIZE_BONUS = 8

interface LyricsImmersiveProps {
  title: string
  artist: string
  lines: readonly LyricLine[]
  activeLine: number
  synced: boolean
  /** La chanson de la page est celle en lecture (commandes et suivi actifs) */
  isThisSong: boolean
  isPlaying: boolean
  onSeek?: (timestamp: number) => void
  /** Couleur dominante de la pochette : fond teinté */
  coverColor?: string | null
  onClose: () => void
}

/**
 * Paroles en plein écran (style lecteur) : gros texte, ligne en cours nette, autres atténuées,
 * suivi automatique avec pause, écran gardé allumé tant que le mode est ouvert.
 */
export default function LyricsImmersive({
  title, artist, lines, activeLine, synced, isThisSong, isPlaying, onSeek, coverColor, onClose,
}: LyricsImmersiveProps) {
  const tint = coverStyle(coverColor)
  const scrollRef = useRef<HTMLDivElement>(null)
  const fontSize = useLyricsFontSize()
  const { paused, resume } = useLyricsFollow({
    activeLine,
    enabled: synced && isThisSong && isPlaying,
    containerRef: scrollRef,
    scrollsInContainer: true,
  })
  useWakeLock(true)

  // Échap ferme ; la page derrière ne défile plus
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

  return (
    <div role="dialog" aria-modal="true" aria-label={`Paroles de ${title}`} className={`fixed inset-0 z-modal flex flex-col pt-safe pb-safe animate-fade-in ${tint ? 'cover-tint' : 'bg-page'}`} style={tint}>
      <div className="shrink-0 flex items-center gap-3 px-3 sm:px-6 py-2 border-b border-line">
        <button type="button" onClick={onClose} aria-label="Quitter le plein écran" className="min-w-[44px] min-h-[44px] flex items-center justify-center text-fg">
          <X size={24} aria-hidden="true" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="truncate font-bold text-fg">{title}</p>
          <p className="truncate text-sm text-fg-muted">{artist}</p>
        </div>
        <FontSizeButtons {...fontSize} />
      </div>

      <div ref={scrollRef} className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <LyricsLines
          lines={lines}
          activeLine={activeLine}
          synced={synced}
          size={fontSize.size + IMMERSIVE_SIZE_BONUS}
          onSeek={onSeek}
          variant="immersive"
          className="mx-auto max-w-3xl px-6 py-[30vh]"
        />
      </div>

      {paused && (
        <div className="absolute inset-x-0 bottom-28 flex justify-center pointer-events-none">
          <ResumeFollowButton onClick={resume} className="pointer-events-auto" />
        </div>
      )}

      {isThisSong && (
        <div className="shrink-0 border-t border-line px-4 sm:px-6 pt-3 pb-4 flex items-center gap-4">
          <PlayPauseButton size="md" />
          <SeekSlider className="flex-1" />
        </div>
      )}
    </div>
  )
}

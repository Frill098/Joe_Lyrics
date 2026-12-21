'use client'

import { forwardRef } from 'react'
import type { LyricLine } from '@/lib/lyrics-parser'
import { cn } from '@/lib/utils'

interface LyricsLinesProps {
  lines: readonly LyricLine[]
  /** Ligne en cours (-1 : aucune) */
  activeLine: number
  /** Paroles synchronisées : lignes non actives atténuées */
  synced: boolean
  /** Taille du texte (px) */
  size: number
  /** Aller à une ligne (lecture à cet instant) ; absent : lignes non cliquables */
  onSeek?: (timestamp: number) => void
  /** « page » : sur fond de page ; « immersive » : plein écran (texte plus gras, plus aéré) */
  variant?: 'page' | 'immersive'
  className?: string
}

/**
 * Lignes de paroles : ligne en cours nette (couleur d'accent, gras), autres atténuées, sans zoom
 * (aucun saut de mise en page). Paroles non synchronisées : texte lisible et aéré, sans surbrillance.
 */
const LyricsLines = forwardRef<HTMLOListElement, LyricsLinesProps>(function LyricsLines(
  { lines, activeLine, synced, size, onSeek, variant = 'page', className },
  ref
) {
  const immersive = variant === 'immersive'
  return (
    <ol
      ref={ref}
      className={cn('flex flex-col', immersive ? 'gap-5' : 'gap-3', className)}
      style={{ fontSize: `${size}px`, lineHeight: 1.45 }}
    >
      {lines.map((line, index) => {
        if (line.text.trim() === '') return <li key={index} aria-hidden="true" className={immersive ? 'h-4' : 'h-3'} />
        const active = index === activeLine
        const seekable = Boolean(onSeek) && line.timestamp !== -1
        const tone = !synced
          ? 'text-fg'
          : active
            ? 'text-accent-ink'
            : 'text-fg-muted'
        const weight = immersive || active ? 'font-bold' : 'font-medium'
        const content = <span className={cn('transition-colors duration-200', tone, weight)}>{line.text}</span>
        return (
          <li key={index} data-line={index} aria-current={active ? 'true' : undefined}>
            {seekable ? (
              <button
                type="button"
                onClick={() => onSeek?.(line.timestamp)}
                className="w-full text-left rounded-lg -mx-2 px-2 py-0.5 hover:bg-subtle focus-visible:bg-subtle"
              >
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        )
      })}
    </ol>
  )
})

export default LyricsLines

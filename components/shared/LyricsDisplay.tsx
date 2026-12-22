'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Presentation } from 'lucide-react'
import { useMusicPlayer, usePlayerProgress } from '@/components/providers/MusicPlayerProvider'
import type { LyricLine } from '@/lib/lyrics-parser'
import { findActiveLine, isSynchronized } from '@/lib/lyrics-sync'
import LyricsLines from '@/components/lyrics/LyricsLines'
import { FontSizeButtons, ResumeFollowButton } from '@/components/lyrics/LyricsControls'
import { useLyricsFontSize } from '@/components/lyrics/useLyricsFontSize'
import { useLyricsFollow } from '@/components/lyrics/useLyricsFollow'
import { useWakeLock } from '@/components/lyrics/useWakeLock'
import LyricsImmersive from '@/components/lyrics/LyricsImmersive'
import ChoirMode from '@/components/lyrics/ChoirMode'

type LyricsMode = 'page' | 'immersive' | 'choir'

/** Chanson telle que la page la fournit (lecture depuis une ligne) */
export interface LyricsSong {
  id_chanson: number
  slug: string
  titre: string
  duree?: string | null
  youtube_url?: string | null
  image_url?: string | null
  artiste: { nom: string; slug: string }
  album?: { couverture?: string | null; couleur_dominante?: string | null } | null
}

interface LyricsDisplayProps {
  lyrics: LyricLine[]
  chanson: LyricsSong
}

/**
 * Paroles de la page chanson : elles défilent avec la page (pas de cadre à hauteur fixe).
 * Synchronisées et en lecture : ligne en cours suivie, pause si l'utilisateur fait défiler,
 * écran gardé allumé. Taille du texte réglable (A− / A+).
 */
export default function LyricsDisplay({ lyrics, chanson }: LyricsDisplayProps) {
  const { currentTrack, duration, isPlaying, playTrack, seekTo } = useMusicPlayer()
  const currentTime = usePlayerProgress()
  const listRef = useRef<HTMLOListElement>(null)
  const pendingSeekRef = useRef<number | null>(null)
  const fontSize = useLyricsFontSize()
  const [mode, setMode] = useState<LyricsMode>('page')
  const backToPage = useCallback(() => setMode('page'), [])

  const synced = isSynchronized(lyrics)
  const isThisSong = currentTrack?.id === chanson.id_chanson
  const activeLine = synced && isThisSong ? findActiveLine(lyrics, currentTime) : -1
  const following = synced && isThisSong && isPlaying

  const { paused, resume } = useLyricsFollow({ activeLine, enabled: following && mode === 'page', containerRef: listRef })
  useWakeLock(isThisSong && isPlaying)

  // Seek demandé avant que la piste soit prête : appliqué dès que sa durée est connue
  useEffect(() => {
    if (isThisSong && duration > 0 && pendingSeekRef.current !== null) {
      seekTo(pendingSeekRef.current)
      pendingSeekRef.current = null
    }
  }, [isThisSong, duration, seekTo])

  const handleSeek = (timestamp: number) => {
    if (isThisSong) {
      seekTo(timestamp)
      return
    }
    if (!chanson.youtube_url) return
    pendingSeekRef.current = timestamp
    playTrack({
      id: chanson.id_chanson,
      titre: chanson.titre,
      artiste: chanson.artiste.nom,
      artisteSlug: chanson.artiste.slug,
      slug: chanson.slug,
      youtube_url: chanson.youtube_url,
      image_url: chanson.album?.couverture || chanson.image_url || null,
      couleur: chanson.album?.couleur_dominante ?? null,
      duree: chanson.duree,
    })
  }

  const canSeek = synced && Boolean(chanson.youtube_url)

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <FontSizeButtons {...fontSize} />
          <button type="button" onClick={() => setMode('immersive')} className="btn-secondary btn-sm">
            <Maximize2 size={16} aria-hidden="true" /> Plein écran
          </button>
          <button type="button" onClick={() => setMode('choir')} className="btn-secondary btn-sm">
            <Presentation size={16} aria-hidden="true" /> Mode chorale
          </button>
        </div>
        {canSeek && !isThisSong && (
          <p className="text-xs text-fg-faint">Touchez une ligne pour écouter à partir de ce passage</p>
        )}
      </div>

      <LyricsLines
        ref={listRef}
        lines={lyrics}
        activeLine={activeLine}
        synced={synced}
        size={fontSize.size}
        onSeek={canSeek ? handleSeek : undefined}
      />

      {mode === 'immersive' && (
        <LyricsImmersive
          title={chanson.titre}
          artist={chanson.artiste.nom}
          lines={lyrics}
          activeLine={activeLine}
          synced={synced}
          isThisSong={isThisSong}
          isPlaying={isPlaying}
          onSeek={canSeek ? handleSeek : undefined}
          coverColor={chanson.album?.couleur_dominante}
          onClose={backToPage}
        />
      )}
      {mode === 'choir' && (
        <ChoirMode title={chanson.titre} lines={lyrics} activeLine={following ? activeLine : -1} onClose={backToPage} />
      )}

      {paused && mode === 'page' && (
        <div className="fixed inset-x-0 bottom-[calc(56px+72px+12px+env(safe-area-inset-bottom))] lg:bottom-24 flex justify-center pointer-events-none">
          <ResumeFollowButton onClick={resume} className="pointer-events-auto" />
        </div>
      )}
    </div>
  )
}

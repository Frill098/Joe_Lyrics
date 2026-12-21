'use client'

import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '@/lib/api-client'
import { readStoredLyrics, type LyricLine } from '@/lib/lyrics-parser'
import { findActiveLine, isSynchronized } from '@/lib/lyrics-sync'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { Skeleton } from '@/components/ui/skeleton'
import LyricsLines from '@/components/lyrics/LyricsLines'
import { FontSizeButtons, ResumeFollowButton } from '@/components/lyrics/LyricsControls'
import { useLyricsFontSize } from '@/components/lyrics/useLyricsFontSize'
import { useLyricsFollow } from '@/components/lyrics/useLyricsFollow'
import { useWakeLock } from '@/components/lyrics/useWakeLock'

type LyricsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; lines: LyricLine[] }

interface PlayerLyricsProps {
  slug: string
  currentTime: number
}

/**
 * Paroles de la piste en cours dans le lecteur plein écran : ligne en cours nette, suivie
 * automatiquement (pause si l'utilisateur fait défiler), taille réglable, écran allumé en lecture.
 */
export default function PlayerLyrics({ slug, currentTime }: PlayerLyricsProps) {
  const { isPlaying, seekTo } = useMusicPlayer()
  const [state, setState] = useState<LyricsState>({ status: 'loading' })
  const listRef = useRef<HTMLOListElement>(null)
  const fontSize = useLyricsFontSize()

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading' })
    apiFetch<{ lyrics_synchronises: string | null }>(`/api/chansons/${slug}`, { signal: controller.signal })
      .then(({ data }) => setState({ status: 'ready', lines: readStoredLyrics(data.lyrics_synchronises) }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' })
      })
    return () => controller.abort()
  }, [slug])

  const lines = state.status === 'ready' ? state.lines : []
  const synced = isSynchronized(lines)
  const active = synced ? findActiveLine(lines, currentTime) : -1

  const { paused, resume } = useLyricsFollow({
    activeLine: active,
    enabled: synced && isPlaying,
    containerRef: listRef,
    scrollsInContainer: true,
  })
  useWakeLock(isPlaying)

  if (state.status === 'loading') {
    return (
      <div role="status" className="px-6 py-6 flex flex-col gap-4">
        <span className="sr-only">Chargement des paroles…</span>
        {[85, 70, 90, 60].map((width, i) => (
          <Skeleton key={i} className="h-6" style={{ width: `${width}%` }} />
        ))}
      </div>
    )
  }

  if (state.status === 'error') {
    return <p className="px-6 py-10 text-center text-fg-muted">Impossible de charger les paroles.</p>
  }

  if (!lines.length) {
    return <p className="px-6 py-10 text-center text-fg-muted">Paroles non disponibles pour ce chant.</p>
  }

  return (
    <div className="relative">
      <FontSizeButtons {...fontSize} className="px-6 pt-4" />
      <LyricsLines
        ref={listRef}
        lines={lines}
        activeLine={active}
        synced={synced}
        size={fontSize.size + 4}
        onSeek={synced ? seekTo : undefined}
        variant="immersive"
        className="px-6 pt-4 pb-[20vh]"
      />
      {paused && (
        <div className="sticky bottom-3 flex justify-center pointer-events-none">
          <ResumeFollowButton onClick={resume} className="pointer-events-auto" />
        </div>
      )}
    </div>
  )
}

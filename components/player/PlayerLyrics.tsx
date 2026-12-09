'use client'

import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '@/lib/api-client'
import { readStoredLyrics, type LyricLine } from '@/lib/lyrics-parser'
import { findActiveLine, isSynchronized } from '@/lib/lyrics-sync'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

type LyricsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; lines: LyricLine[] }

interface PlayerLyricsProps {
  slug: string
  currentTime: number
}

/** Paroles de la piste en cours dans le lecteur plein écran (ligne active nette, sans zoom) */
export default function PlayerLyrics({ slug, currentTime }: PlayerLyricsProps) {
  const [state, setState] = useState<LyricsState>({ status: 'loading' })
  const listRef = useRef<HTMLOListElement>(null)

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

  // La ligne en cours reste visible (défilement doux, désactivé si l'utilisateur réduit les animations)
  useEffect(() => {
    if (active < 0) return
    const el = listRef.current?.querySelector<HTMLElement>(`[data-line="${active}"]`)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el?.scrollIntoView?.({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [active])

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
    <ol ref={listRef} className="px-6 py-6 flex flex-col gap-4 text-2xl leading-snug font-bold">
      {lines.map((line, index) =>
        line.text === '' ? (
          <li key={index} aria-hidden="true" className="h-2" />
        ) : (
          <li
            key={index}
            data-line={index}
            aria-current={index === active ? 'true' : undefined}
            className={cn(
              'transition-colors duration-200',
              !synced && 'text-fg',
              synced && (index === active ? 'text-accent-ink' : 'text-fg-muted')
            )}
          >
            {line.text}
          </li>
        )
      )}
    </ol>
  )
}

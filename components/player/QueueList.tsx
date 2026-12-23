'use client'

import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { cn } from '@/lib/utils'

/** File d'attente : toucher un titre le lance en conservant la file */
export default function QueueList({ className }: { className?: string }) {
  const { queue, currentTrack, playTrack } = useMusicPlayer()

  if (!queue.length) {
    return <p className={cn('px-4 py-8 text-center text-sm text-fg-muted', className)}>La file d’attente est vide.</p>
  }

  return (
    <ul aria-label="File d’attente" className={cn('flex flex-col', className)}>
      {queue.map((track, index) => {
        const current = track.id === currentTrack?.id
        return (
          // Identifiant seul : la file garantit son unicité (BUG-13). Y ajouter la position
          // changerait la clé de tous les titres suivants à chaque retrait.
          <li key={track.id}>
            <button
              type="button"
              onClick={() => playTrack(track, queue)}
              aria-current={current ? 'true' : undefined}
              className={cn(
                'w-full min-h-[56px] flex items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-subtle',
                current && 'bg-accent/10'
              )}
            >
              <span className="w-5 shrink-0 text-center text-xs tabular-nums text-fg-faint">{index + 1}</span>
              <span className="flex-1 min-w-0">
                <span className={cn('block truncate text-[15px] font-medium', current ? 'text-accent-ink' : 'text-fg')}>
                  {track.titre}
                </span>
                <span className="block truncate text-sm text-fg-muted">{track.artiste}</span>
              </span>
              {track.duree && <span className="shrink-0 text-xs tabular-nums text-fg-faint">{track.duree}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

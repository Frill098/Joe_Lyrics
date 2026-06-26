'use client'
import { useEffect, useRef, useState } from 'react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'

export interface LyricLine {
  timestamp: number
  time: string
  text: string
}

interface LyricsDisplayProps {
  lyrics: LyricLine[]
  chanson: any
}

export default function LyricsDisplay({ lyrics, chanson }: LyricsDisplayProps) {
  const { currentTrack, currentTime, duration, playTrack, seekTo } = useMusicPlayer()
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeLine, setActiveLine] = useState(-1)
  const pendingSeekRef = useRef<number | null>(null)
  const isThisSong = currentTrack?.id === chanson.id_chanson

  // Synchroniser avec le lecteur global SI c'est la bonne chanson
  const time = isThisSong ? currentTime : 0

  // Calculer la ligne active à chaque tick du lecteur
  useEffect(() => {
    if (!lyrics.length) return
    let idx = -1
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (lyrics[i].timestamp !== -1 && time >= lyrics[i].timestamp) {
        idx = i
        break
      }
    }
    setActiveLine(idx)
  }, [time, lyrics])

  // Appliquer le seek en attente quand la piste devient active et que la durée est connue
  useEffect(() => {
    if (isThisSong && duration > 0 && pendingSeekRef.current !== null) {
      seekTo(pendingSeekRef.current)
      pendingSeekRef.current = null
    }
  }, [isThisSong, duration, seekTo])

  // Auto-scroll : ne se déclenche que quand isThisSong et que la ligne active change
  useEffect(() => {
    if (!isThisSong || activeLine === -1) return
    const container = containerRef.current
    if (!container) return
    const el = container.querySelector<HTMLElement>(`[data-line="${activeLine}"]`)
    if (!el) return
    const containerRect = container.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const offsetInContainer = (elRect.top - containerRect.top) + container.scrollTop
    const target = offsetInContainer - container.clientHeight / 2 + el.clientHeight / 2
    container.scrollTo({ top: Math.max(0, target), behavior: 'smooth' })
  }, [activeLine, isThisSong])

  const handleLineClick = (timestamp: number) => {
    if (!chanson.youtube_url || timestamp === -1) return
    if (!isThisSong) {
      // Stocker le seek en attente, puis lancer la piste
      pendingSeekRef.current = timestamp
      playTrack({
        id: chanson.id_chanson,
        titre: chanson.titre,
        artiste: chanson.artiste.nom,
        artisteSlug: chanson.artiste.slug,
        slug: chanson.slug,
        youtube_url: chanson.youtube_url,
        image_url: chanson.album?.couverture || chanson.image_url,
        duree: chanson.duree,
      })
    } else {
      seekTo(timestamp)
    }
  }

  return (
    <div
      ref={containerRef}
      className="lyrics-scroll p-6 max-h-[560px] overflow-y-auto"
    >
      <div className="space-y-1">
        {lyrics.map((line, index) => (
          <div
            key={index}
            data-line={index}
            onClick={() => handleLineClick(line.timestamp)}
            className={`
              px-4 py-3 rounded-xl transition-all duration-300
              ${line.timestamp !== -1 ? 'cursor-pointer' : ''}
              ${index === activeLine
                ? 'scale-105'
                : line.text === ''
                  ? 'my-1'
                  : 'theme-text-muted hover:theme-text theme-hover'}
            `}
            style={index === activeLine
              ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)',
                  color: '#ffffff', fontWeight: 700 }
              : {}}
          >
            {line.text !== '' ? (
              <span className="text-lg leading-relaxed">{line.text}</span>
            ) : (
              <span className="block h-2" />
            )}
          </div>
        ))}
      </div>

      {/* Indication si non synchronisé avec ce player */}
      {!isThisSong && chanson.youtube_url && (
        <p className="text-center text-xs theme-text-faint mt-4">
          Cliquez sur une ligne pour démarrer la chanson à ce moment
        </p>
      )}
    </div>
  )
}

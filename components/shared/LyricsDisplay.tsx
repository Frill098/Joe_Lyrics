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
  const { currentTrack, currentTime, playTrack, seekTo } = useMusicPlayer()
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeLine, setActiveLine] = useState(-1)
  const isThisSong = currentTrack?.id === chanson.id_chanson

  // Synchroniser avec le lecteur global SI c'est la bonne chanson
  const time = isThisSong ? currentTime : 0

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
    // Auto-scroll
    if (idx !== -1 && containerRef.current) {
      const el = containerRef.current.querySelector(`[data-line="${idx}"]`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [time, lyrics])

  const handleLineClick = (timestamp: number) => {
    if (!chanson.youtube_url) return
    if (!isThisSong) {
      // Lancer la chanson puis seek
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
      // Seek après un court délai (attendre que le player démarre)
      setTimeout(() => seekTo(timestamp), 800)
    } else if (timestamp !== -1) {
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

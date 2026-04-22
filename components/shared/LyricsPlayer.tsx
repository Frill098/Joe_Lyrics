'use client'

import { useState, useEffect, useRef } from 'react'
import ReactPlayer from 'react-player/youtube'
import { LyricLine } from '@/lib/lyrics-parser'
import { Music4, Mic2, Play, Pause } from 'lucide-react'

interface LyricsPlayerProps {
  youtubeUrl: string
  lyrics: LyricLine[]
  titre: string
  artiste: string
}

export default function LyricsPlayer({
  youtubeUrl,
  lyrics,
  titre,
  artiste
}: LyricsPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [activeLine, setActiveLine] = useState(-1)
  const playerRef = useRef<ReactPlayer>(null)
  const lyricsContainerRef = useRef<HTMLDivElement>(null)

  // Mettre à jour la ligne active selon le temps de lecture
  useEffect(() => {
    if (!lyrics.length) return

    let activeIndex = -1
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (lyrics[i].timestamp !== -1 && currentTime >= lyrics[i].timestamp) {
        activeIndex = i
        break
      }
    }

    setActiveLine(activeIndex)

    // Auto-scroll vers la ligne active
    if (activeIndex !== -1 && lyricsContainerRef.current) {
      const activeElement = lyricsContainerRef.current.querySelector(
        `[data-line-index="${activeIndex}"]`
      )
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
      }
    }
  }, [currentTime, lyrics])

  // Gérer la progression de la vidéo
  const handleProgress = (state: { playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds)
  }

  // Cliquer sur une ligne pour sauter à ce moment
  const handleLineClick = (timestamp: number) => {
    if (timestamp !== -1 && playerRef.current) {
      playerRef.current.seekTo(timestamp, 'seconds')
    }
  }

  return (
    <div className="glass-card p-6">
      {/* En-tête avec titre et artiste */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Music4 size={24} style={{ color: '#40E0D0' }} />
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'Montserrat', color: '#000080' }}>
            {titre}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Mic2 size={16} style={{ color: '#708090' }} />
          <p className="text-base" style={{ color: '#708090' }}>{artiste}</p>
        </div>
      </div>

      {/* Lecteur YouTube */}
      <div className="player-container mb-6 rounded-2xl overflow-hidden">
        <ReactPlayer
          ref={playerRef}
          url={youtubeUrl}
          playing={playing}
          controls
          width="100%"
          height="400px"
          onProgress={handleProgress}
          progressInterval={100}
        />
      </div>

      {/* Contrôles */}
      <div className="controls mb-4 flex items-center justify-between">
        <button
          onClick={() => setPlaying(!playing)}
          className="flex items-center gap-2 px-6 py-3 rounded-full text-white font-semibold transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playing ? 'Pause' : 'Lecture'}
        </button>
      </div>

      {/* Paroles synchronisées */}
      <div
        ref={lyricsContainerRef}
        className="lyrics-container lyrics-scroll rounded-2xl p-6 max-h-96 overflow-y-auto"
        style={{ background: 'rgba(64,224,208,0.04)' }}
      >
        {lyrics.length > 0 ? (
          <div className="space-y-2">
            {lyrics.map((line, index) => (
              <div
                key={index}
                data-line-index={index}
                onClick={() => handleLineClick(line.timestamp)}
                className={`
                  lyric-line p-3 rounded-xl transition-all duration-300 cursor-pointer
                  ${
                    index === activeLine
                      ? 'text-white font-bold scale-105 shadow-lg'
                      : 'hover:bg-teal-50'
                  }
                `}
                style={
                  index === activeLine
                    ? { background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }
                    : { color: '#708090' }
                }
              >
                {line.timestamp !== -1 && (
                  <span 
                    className="text-sm mr-3"
                    style={
                      index === activeLine
                        ? { opacity: 0.7 }
                        : { color: '#40E0D0' }
                    }
                  >
                    {line.time}
                  </span>
                )}
                <span>{line.text}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center" style={{ color: '#708090' }}>
            Aucune parole disponible pour cette chanson
          </p>
        )}
      </div>

      {/* Barre de progression */}
      <div className="progress-bar mt-4">
        <div className="flex justify-between text-sm mb-1" style={{ color: '#708090' }}>
          <span>{formatTime(currentTime)}</span>
          <span>
            {playerRef.current?.getDuration()
              ? formatTime(playerRef.current.getDuration())
              : '0:00'}
          </span>
        </div>
        <div className="w-full rounded-full h-2" style={{ background: 'rgba(64,224,208,0.15)' }}>
          <div
            className="h-2 rounded-full transition-all"
            style={{
              background: 'linear-gradient(90deg, #40E0D0, #30D5C8)',
              width: `${
                playerRef.current?.getDuration()
                  ? (currentTime / playerRef.current.getDuration()) * 100
                  : 0
              }%`
            }}
          />
        </div>
      </div>
    </div>
  )
}

// Formater le temps en MM:SS
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

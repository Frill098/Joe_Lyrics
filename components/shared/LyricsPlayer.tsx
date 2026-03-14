'use client'

import { useState, useEffect, useRef } from 'react'
import ReactPlayer from 'react-player/youtube'
import { LyricLine } from '@/lib/lyrics-parser'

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
    <div className="lyrics-player">
      {/* Lecteur YouTube */}
      <div className="player-container mb-6">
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
        <div>
          <h2 className="text-2xl font-bold">{titre}</h2>
          <p className="text-gray-600">{artiste}</p>
        </div>
        <button
          onClick={() => setPlaying(!playing)}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>

      {/* Paroles synchronisées */}
      <div
        ref={lyricsContainerRef}
        className="lyrics-container bg-gray-50 rounded-lg p-6 max-h-96 overflow-y-auto"
      >
        {lyrics.length > 0 ? (
          <div className="space-y-2">
            {lyrics.map((line, index) => (
              <div
                key={index}
                data-line-index={index}
                onClick={() => handleLineClick(line.timestamp)}
                className={`
                  lyric-line p-3 rounded transition-all duration-300 cursor-pointer
                  ${
                    index === activeLine
                      ? 'bg-blue-600 text-white font-bold scale-105 shadow-lg'
                      : 'hover:bg-gray-200'
                  }
                `}
              >
                {line.timestamp !== -1 && (
                  <span className="text-sm opacity-70 mr-3">
                    {line.time}
                  </span>
                )}
                <span>{line.text}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">
            Aucune parole disponible pour cette chanson
          </p>
        )}
      </div>

      {/* Barre de progression */}
      <div className="progress-bar mt-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>{formatTime(currentTime)}</span>
          <span>
            {playerRef.current?.getDuration()
              ? formatTime(playerRef.current.getDuration())
              : '0:00'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{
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

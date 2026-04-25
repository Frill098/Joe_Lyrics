'use client'
import { createContext, useContext, useState, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'

export interface Track {
  id: number
  titre: string
  artiste: string
  artisteSlug: string
  slug: string
  youtube_url: string
  image_url?: string | null
  duree?: string | null
}

interface MusicPlayerContextType {
  currentTrack: Track | null
  queue: Track[]
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  isShuffled: boolean
  repeatMode: 'none' | 'one' | 'all'
  playTrack: (track: Track, queue?: Track[]) => void
  playAlbum: (tracks: Track[]) => void
  togglePlay: () => void
  nextTrack: () => void
  prevTrack: () => void
  seekTo: (time: number) => void
  setVolume: (v: number) => void
  toggleMute: () => void
  toggleShuffle: () => void
  toggleRepeat: () => void
  addToQueue: (track: Track) => void
  removeFromQueue: (id: number) => void
  onProgress: (state: { playedSeconds: number }) => void
  onDuration: (d: number) => void
  onEnded: () => void
  playerRef: React.RefObject<any>
}

const MusicPlayerContext = createContext<MusicPlayerContextType | null>(null)

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [queue, setQueue] = useState<Track[]>([])
  const [queueIndex, setQueueIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none')
  const playerRef = useRef<any>(null)

  const playTrack = useCallback((track: Track, newQueue?: Track[]) => {
    if (newQueue) {
      setQueue(newQueue)
      setQueueIndex(newQueue.findIndex(t => t.id === track.id))
    }
    setCurrentTrack(track)
    setIsPlaying(true)
    setCurrentTime(0)
    // Enregistrer l'écoute en DB
    if (session?.user?.id) {
      fetch('/api/ecoutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_utilisateur: session.user.id,
          id_chanson: track.id
        })
      }).catch(() => {})
    }
  }, [session])

  const playAlbum = useCallback((tracks: Track[]) => {
    if (!tracks.length) return
    setQueue(tracks)
    setQueueIndex(0)
    setCurrentTrack(tracks[0])
    setIsPlaying(true)
  }, [])

  const nextTrack = useCallback(() => {
    if (!queue.length) return
    let next = queueIndex + 1
    if (isShuffled) next = Math.floor(Math.random() * queue.length)
    if (next >= queue.length) {
      if (repeatMode === 'all') next = 0
      else { setIsPlaying(false); return }
    }
    setQueueIndex(next)
    setCurrentTrack(queue[next])
    setCurrentTime(0)
  }, [queue, queueIndex, isShuffled, repeatMode])

  const prevTrack = useCallback(() => {
    if (currentTime > 3) { seekTo(0); return }
    const prev = Math.max(0, queueIndex - 1)
    setQueueIndex(prev)
    setCurrentTrack(queue[prev] || currentTrack)
    setCurrentTime(0)
  }, [queue, queueIndex, currentTime, currentTrack])

  const seekTo = useCallback((time: number) => {
    playerRef.current?.seekTo(time, 'seconds')
    setCurrentTime(time)
  }, [])

  const setVolume = useCallback((v: number) => {
    setVolumeState(v)
    setIsMuted(v === 0)
  }, [])

  const toggleMute = useCallback(() => setIsMuted(p => !p), [])
  const togglePlay = useCallback(() => setIsPlaying(p => !p), [])
  const toggleShuffle = useCallback(() => setIsShuffled(p => !p), [])
  const toggleRepeat = useCallback(() => {
    setRepeatMode(p => p === 'none' ? 'one' : p === 'one' ? 'all' : 'none')
  }, [])

  const addToQueue = useCallback((track: Track) => {
    setQueue(p => [...p, track])
  }, [])

  const removeFromQueue = useCallback((id: number) => {
    setQueue(p => p.filter(t => t.id !== id))
  }, [])

  const onProgress = useCallback((state: { playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds)
  }, [])

  const onDuration = useCallback((d: number) => setDuration(d), [])

  const onEnded = useCallback(() => {
    if (repeatMode === 'one') { seekTo(0); return }
    nextTrack()
  }, [repeatMode, nextTrack, seekTo])

  return (
    <MusicPlayerContext.Provider value={{
      currentTrack, queue, isPlaying, currentTime, duration,
      volume, isMuted, isShuffled, repeatMode,
      playTrack, playAlbum, togglePlay, nextTrack, prevTrack,
      seekTo, setVolume, toggleMute, toggleShuffle, toggleRepeat,
      addToQueue, removeFromQueue, onProgress, onDuration, onEnded,
      playerRef
    }}>
      {children}
    </MusicPlayerContext.Provider>
  )
}

export const useMusicPlayer = () => {
  const ctx = useContext(MusicPlayerContext)
  if (!ctx) throw new Error('useMusicPlayer doit être utilisé dans MusicPlayerProvider')
  return ctx
}

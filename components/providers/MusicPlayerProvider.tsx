'use client'
import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import { useSession } from 'next-auth/react'

const STORAGE_KEY = 'joelyrics_player'

function saveToStorage(data: { queue: Track[]; queueIndex: number; volume: number; repeatMode: string; isShuffled: boolean }) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch {}
}

function loadFromStorage(): { queue: Track[]; queueIndex: number; volume: number; repeatMode: string; isShuffled: boolean } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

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
  playerError: string | null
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
  onError: () => void
  stopPlayer: () => void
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
  const [playerError, setPlayerError] = useState<string | null>(null)
  const playerRef = useRef<any>(null)

  // Restaurer la queue depuis localStorage au démarrage
  useEffect(() => {
    const saved = loadFromStorage()
    if (saved && saved.queue.length > 0) {
      setQueue(saved.queue)
      setQueueIndex(saved.queueIndex ?? 0)
      setCurrentTrack(saved.queue[saved.queueIndex ?? 0] ?? null)
      setVolumeState(saved.volume ?? 0.8)
      setRepeatMode((saved.repeatMode as 'none' | 'one' | 'all') ?? 'none')
      setIsShuffled(saved.isShuffled ?? false)
    }
  }, [])

  const playTrack = useCallback((track: Track, newQueue?: Track[]) => {
    const finalQueue = newQueue ?? queue
    const idx = newQueue ? newQueue.findIndex(t => t.id === track.id) : queueIndex
    if (newQueue) {
      setQueue(newQueue)
      setQueueIndex(idx)
    }
    setCurrentTrack(track)
    setIsPlaying(true)
    setCurrentTime(0)
    setPlayerError(null)
    saveToStorage({ queue: finalQueue, queueIndex: idx < 0 ? 0 : idx, volume, repeatMode, isShuffled })
    if (session?.user?.id) {
      fetch('/api/ecoutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_utilisateur: session.user.id, id_chanson: track.id })
      }).catch(() => {})
    }
  }, [session, queue, queueIndex, volume, repeatMode, isShuffled])

  const playAlbum = useCallback((tracks: Track[]) => {
    if (!tracks.length) return
    setQueue(tracks)
    setQueueIndex(0)
    setCurrentTrack(tracks[0])
    setIsPlaying(true)
    setPlayerError(null)
    saveToStorage({ queue: tracks, queueIndex: 0, volume, repeatMode, isShuffled })
  }, [volume, repeatMode, isShuffled])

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
    setPlayerError(null)
    saveToStorage({ queue, queueIndex: next, volume, repeatMode, isShuffled })
  }, [queue, queueIndex, isShuffled, repeatMode, volume])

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
    saveToStorage({ queue, queueIndex, volume: v, repeatMode, isShuffled })
  }, [queue, queueIndex, repeatMode, isShuffled])

  const toggleMute = useCallback(() => setIsMuted(p => !p), [])
  const togglePlay = useCallback(() => setIsPlaying(p => !p), [])
  const toggleShuffle = useCallback(() => {
    setIsShuffled(p => { saveToStorage({ queue, queueIndex, volume, repeatMode, isShuffled: !p }); return !p })
  }, [queue, queueIndex, volume, repeatMode])
  const toggleRepeat = useCallback(() => {
    setRepeatMode(p => {
      const next = p === 'none' ? 'one' : p === 'one' ? 'all' : 'none'
      saveToStorage({ queue, queueIndex, volume, repeatMode: next, isShuffled })
      return next
    })
  }, [queue, queueIndex, volume, isShuffled])

  const onError = useCallback(() => {
    setPlayerError('Impossible de lire cette piste (vidéo indisponible ou géobloquée)')
    setIsPlaying(false)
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

  const stopPlayer = useCallback(() => {
    setIsPlaying(false)
    setCurrentTrack(null)
    setQueue([])
    setQueueIndex(0)
    setCurrentTime(0)
    setDuration(0)
    setPlayerError(null)
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  return (
    <MusicPlayerContext.Provider value={{
      currentTrack, queue, isPlaying, currentTime, duration,
      volume, isMuted, isShuffled, repeatMode, playerError,
      playTrack, playAlbum, togglePlay, nextTrack, prevTrack,
      seekTo, setVolume, toggleMute, toggleShuffle, toggleRepeat,
      addToQueue, removeFromQueue, onProgress, onDuration, onEnded, onError,
      stopPlayer, playerRef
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

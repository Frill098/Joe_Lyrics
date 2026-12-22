'use client'
import { createContext, useContext, useState, useRef, useCallback, useEffect, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import {
  emptyQueue,
  startTrack,
  nextIndex as computeNextIndex,
  prevIndex as computePrevIndex,
  addToQueue as queueAdd,
  removeFromQueue as queueRemove,
  setShuffle,
  type QueueState,
  type RepeatMode,
} from '@/lib/player/queue'

const STORAGE_KEY = 'joelyrics_player'
const RESTART_THRESHOLD_SECONDS = 3

export interface Track {
  id: number
  titre: string
  artiste: string
  artisteSlug: string
  slug: string
  youtube_url: string
  image_url?: string | null
  duree?: string | null
  /** Couleur dominante de la pochette (#RRGGBB) : fond teinté du lecteur plein écran */
  couleur?: string | null
}

interface StoredPlayer {
  queue: Track[]
  queueIndex: number
  volume: number
  repeatMode: RepeatMode
  isShuffled: boolean
}

function isTrack(value: unknown): value is Track {
  if (typeof value !== 'object' || value === null) return false
  const t = value as Record<string, unknown>
  return typeof t.id === 'number' && typeof t.titre === 'string' && typeof t.youtube_url === 'string'
    && typeof t.slug === 'string' && typeof t.artiste === 'string'
}

/** Lecture tolérante du stockage navigateur : un contenu corrompu est ignoré */
function loadFromStorage(): StoredPlayer | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<StoredPlayer>
    const queue = Array.isArray(data.queue) ? data.queue.filter(isTrack) : []
    if (queue.length === 0) return null
    const index = typeof data.queueIndex === 'number' ? data.queueIndex : 0
    return {
      queue,
      queueIndex: Math.min(Math.max(0, index), queue.length - 1),
      volume: typeof data.volume === 'number' ? Math.min(Math.max(0, data.volume), 1) : 0.8,
      repeatMode: data.repeatMode === 'one' || data.repeatMode === 'all' ? data.repeatMode : 'none',
      isShuffled: data.isShuffled === true,
    }
  } catch {
    return null
  }
}

function saveToStorage(data: StoredPlayer) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Stockage indisponible (navigation privée, quota) : la lecture continue sans persistance
  }
}

interface MusicPlayerContextType {
  currentTrack: Track | null
  queue: Track[]
  isPlaying: boolean
  duration: number
  volume: number
  isMuted: boolean
  isShuffled: boolean
  repeatMode: RepeatMode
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- instance react-player (non typée par la lib)
  playerRef: React.RefObject<any>
}

const MusicPlayerContext = createContext<MusicPlayerContextType | null>(null)

/**
 * BUG-14 : la progression avance plusieurs fois par seconde. Isolée dans son propre contexte,
 * elle ne re-rend que les composants qui l'utilisent (barre de progression, paroles
 * synchronisées), et non les 21 consommateurs de l'état du lecteur.
 */
const PlayerProgressContext = createContext<number>(0)

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const userId = session?.user?.id
  const [qs, setQs] = useState<QueueState<Track>>(emptyQueue)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('none')
  const [playerError, setPlayerError] = useState<string | null>(null)
  // Incrémenté à chaque démarrage effectif d'une piste : sert à compter les écoutes
  const [playToken, setPlayToken] = useState(0)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null)
  const restored = useRef(false)

  const currentTrack = qs.queue[qs.index] ?? null
  const isShuffled = qs.shuffleOrder !== null

  // Restaurer la file au démarrage (sans relancer la lecture ni compter d'écoute)
  useEffect(() => {
    const saved = loadFromStorage()
    if (saved) {
      const base: QueueState<Track> = { queue: saved.queue, index: saved.queueIndex, shuffleOrder: null }
      setQs(saved.isShuffled ? setShuffle(base, true) : base)
      setVolumeState(saved.volume)
      setRepeatMode(saved.repeatMode)
    }
    restored.current = true
  }, [])

  // Persister l'état (après la restauration initiale)
  useEffect(() => {
    if (!restored.current) return
    if (qs.queue.length === 0) {
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* stockage indisponible */ }
      return
    }
    saveToStorage({ queue: qs.queue, queueIndex: qs.index, volume, repeatMode, isShuffled })
  }, [qs, volume, repeatMode, isShuffled])

  // Enregistrer une écoute à chaque démarrage de piste (utilisateur connecté uniquement)
  const lastRecorded = useRef<string>('')
  useEffect(() => {
    if (playToken === 0 || !currentTrack || !userId) return
    const key = `${playToken}:${currentTrack.id}`
    if (lastRecorded.current === key) return
    lastRecorded.current = key
    fetch('/api/ecoutes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_chanson: currentTrack.id }),
    }).catch(error => console.warn('[lecteur] Écoute non enregistrée:', error))
  }, [playToken, currentTrack, userId])

  const beginPlayback = useCallback(() => {
    setIsPlaying(true)
    setCurrentTime(0)
    setPlayerError(null)
    setPlayToken(t => t + 1)
  }, [])

  const seekTo = useCallback((time: number) => {
    playerRef.current?.seekTo(time, 'seconds')
    setCurrentTime(time)
  }, [])

  const playTrack = useCallback((track: Track, newQueue?: Track[]) => {
    setQs(prev => startTrack(prev, track, newQueue))
    beginPlayback()
  }, [beginPlayback])

  const playAlbum = useCallback((tracks: Track[]) => {
    if (!tracks.length) return
    setQs(prev => startTrack(prev, tracks[0], tracks))
    beginPlayback()
  }, [beginPlayback])

  /** Passe à l'index donné ; si c'est la même piste (un seul titre), la relance depuis le début */
  const goTo = useCallback((target: number) => {
    if (target === qs.index) seekTo(0)
    setQs(prev => ({ ...prev, index: target }))
    beginPlayback()
  }, [qs.index, seekTo, beginPlayback])

  const nextTrack = useCallback(() => {
    // Le bouton « suivant » boucle toujours ; seule la fin naturelle respecte « sans répétition »
    const target = computeNextIndex(qs, repeatMode === 'none' ? 'all' : repeatMode)
    if (target === null) return
    goTo(target)
  }, [qs, repeatMode, goTo])

  const prevTrack = useCallback(() => {
    if (currentTime > RESTART_THRESHOLD_SECONDS) {
      seekTo(0)
      return
    }
    goTo(computePrevIndex(qs))
  }, [qs, currentTime, seekTo, goTo])

  const onEnded = useCallback(() => {
    if (repeatMode === 'one') {
      seekTo(0)
      setIsPlaying(true)
      return
    }
    const target = computeNextIndex(qs, repeatMode)
    if (target === null) {
      setIsPlaying(false)
      return
    }
    goTo(target)
  }, [qs, repeatMode, seekTo, goTo])

  const setVolume = useCallback((v: number) => {
    setVolumeState(v)
    setIsMuted(v === 0)
  }, [])

  const toggleMute = useCallback(() => setIsMuted(p => !p), [])
  const togglePlay = useCallback(() => setIsPlaying(p => !p), [])
  const toggleShuffle = useCallback(() => setQs(prev => setShuffle(prev, prev.shuffleOrder === null)), [])
  const toggleRepeat = useCallback(() => {
    setRepeatMode(p => (p === 'none' ? 'one' : p === 'one' ? 'all' : 'none'))
  }, [])

  const onError = useCallback(() => {
    setPlayerError('Impossible de lire cette piste (vidéo indisponible ou géobloquée)')
    setIsPlaying(false)
  }, [])

  const addToQueue = useCallback((track: Track) => setQs(prev => queueAdd(prev, track)), [])
  const removeFromQueue = useCallback((id: number) => setQs(prev => queueRemove(prev, id)), [])
  const onProgress = useCallback((state: { playedSeconds: number }) => setCurrentTime(state.playedSeconds), [])
  const onDuration = useCallback((d: number) => setDuration(d), [])

  const stopPlayer = useCallback(() => {
    setIsPlaying(false)
    setQs(emptyQueue())
    setCurrentTime(0)
    setDuration(0)
    setPlayerError(null)
  }, [])

  const value = useMemo<MusicPlayerContextType>(() => ({
    currentTrack, queue: qs.queue, isPlaying, duration,
    volume, isMuted, isShuffled, repeatMode, playerError,
    playTrack, playAlbum, togglePlay, nextTrack, prevTrack,
    seekTo, setVolume, toggleMute, toggleShuffle, toggleRepeat,
    addToQueue, removeFromQueue, onProgress, onDuration, onEnded, onError,
    stopPlayer, playerRef,
  }), [
    currentTrack, qs.queue, isPlaying, duration, volume, isMuted, isShuffled, repeatMode,
    playerError, playTrack, playAlbum, togglePlay, nextTrack, prevTrack, seekTo, setVolume, toggleMute,
    toggleShuffle, toggleRepeat, addToQueue, removeFromQueue, onProgress, onDuration, onEnded, onError, stopPlayer,
  ])

  return (
    <MusicPlayerContext.Provider value={value}>
      <PlayerProgressContext.Provider value={currentTime}>{children}</PlayerProgressContext.Provider>
    </MusicPlayerContext.Provider>
  )
}

export const useMusicPlayer = () => {
  const ctx = useContext(MusicPlayerContext)
  if (!ctx) throw new Error('useMusicPlayer doit être utilisé dans MusicPlayerProvider')
  return ctx
}

/** Temps de lecture courant, en secondes (BUG-14 : séparé de l'état pour éviter les re-rendus) */
export const usePlayerProgress = () => useContext(PlayerProgressContext)

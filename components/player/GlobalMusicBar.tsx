'use client'
import ReactPlayer from 'react-player/youtube'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
         Shuffle, Repeat, Repeat1, ListMusic, X, Music2, Heart, ListPlus } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/lib/toast'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import AddToPlaylistModal from '@/components/modals/AddToPlaylistModal'

export default function GlobalMusicBar() {
  const {
    currentTrack, isPlaying, currentTime, duration, volume, isMuted,
    isShuffled, repeatMode, queue, playerError,
    togglePlay, nextTrack, prevTrack, seekTo, setVolume,
    toggleMute, toggleShuffle, toggleRepeat,
    onProgress, onDuration, onEnded, onError, playerRef
  } = useMusicPlayer()

  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [showQueue, setShowQueue] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)
  const [loadingFavorite, setLoadingFavorite] = useState(false)
  const [showPlaylistModal, setShowPlaylistModal] = useState(false)

  // Quand une nouvelle piste démarre, ré-afficher automatiquement
  useEffect(() => {
    if (currentTrack) setIsVisible(true)
  }, [currentTrack?.id])

  // Vérifier si la piste courante est en favori (1 seul appel ciblé)
  useEffect(() => {
    if (!currentTrack || !session?.user?.id) { setIsFavorite(false); return }
    const checkFavorite = async () => {
      try {
        const res = await fetch(
          `/api/favoris?utilisateur_id=${session.user.id}&type_cible=chanson&id_cible=${currentTrack.id}`
        )
        if (!res.ok) return
        const data = await res.json()
        setIsFavorite((data.data || []).length > 0)
      } catch {}
    }
    checkFavorite()
  }, [currentTrack?.id, session?.user?.id])

  const toggleFavorite = async () => {
    if (!session) {
      toast.info('Connectez-vous pour ajouter des favoris')
      router.push('/auth/login')
      return
    }

    if (!currentTrack) return

    setLoadingFavorite(true)

    try {
      const method = isFavorite ? 'DELETE' : 'POST'
      const response = await fetch('/api/favoris', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type_favori: 'chanson',
          id_element: currentTrack.id
        })
      })

      if (!response.ok) {
        throw new Error('Erreur')
      }

      setIsFavorite(!isFavorite)
      toast.success(isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris')
    } catch (error) {
      console.error('Erreur toggle favori:', error)
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setLoadingFavorite(false)
    }
  }

  if (!currentTrack) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <>
      {/* Lecteur YouTube caché */}
      <div className="hidden">
        <ReactPlayer
          ref={playerRef}
          url={currentTrack.youtube_url}
          playing={isPlaying}
          volume={isMuted ? 0 : volume}
          onProgress={onProgress}
          onDuration={onDuration}
          onEnded={onEnded}
          onError={onError}
          progressInterval={500}
          config={{ playerVars: { controls: 0 } } as any}
        />
      </div>

      {/* Barre flottante */}
      {isVisible && (
        <div
          className="fixed bottom-6 left-1/2 z-[9998] animate-fade-in"
          style={{
            transform: 'translateX(-50%)',
            width: 'min(820px, calc(100vw - 48px))',
          }}
        >
          <div
            className="glass-card px-4 py-3 shadow-2xl relative"
            style={{
              borderRadius: '999px',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              boxShadow: '0 8px 40px rgba(0,0,0,0.35), 0 0 0 1px var(--glass-border)',
            }}
          >
            {/* Bouton fermer */}
            <button
              onClick={() => setIsVisible(false)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full
                         flex items-center justify-center shadow-lg
                         text-white hover:scale-110 active:scale-95 transition-all z-10"
              style={{ background: '#374151' }}
              title="Fermer le lecteur"
            >
              <X size={12} />
            </button>

            {/* Barre de progression (au-dessus du contenu) */}
            <div
              className="absolute top-0 left-6 right-6 h-0.5 rounded-full cursor-pointer"
              style={{ background: 'var(--bg-surface-2)', top: '-1px' }}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const ratio = (e.clientX - rect.left) / rect.width
                seekTo(ratio * duration)
              }}
            >
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #40E0D0, #0D9488)',
                }}
              />
            </div>

            {/* Bandeau erreur YouTube */}
            {playerError && (
              <div className="absolute bottom-full left-0 right-0 mb-2 mx-4 px-4 py-2 rounded-xl text-xs text-center font-medium text-white"
                   style={{ background: 'rgba(239,68,68,0.9)', backdropFilter: 'blur(8px)' }}>
                ⚠️ {playerError} — <button onClick={nextTrack} className="underline ml-1">Piste suivante</button>
              </div>
            )}

            <div className="flex items-center gap-3">
              {/* Cover + infos */}
              <Link href={`/chansons/${currentTrack.slug}`} className="flex items-center gap-3 min-w-0 flex-1 group">
                <div className="w-10 h-10 rounded-full flex-shrink-0 overflow-hidden">
                  <ImageWithFallback
                    src={currentTrack.image_url}
                    alt={currentTrack.titre}
                    type="chanson"
                    className="w-full h-full object-cover"
                    iconSize={16}
                  />
                </div>
                <div className="min-w-0 hidden sm:block">
                  <p className="text-sm font-semibold theme-text truncate group-hover:text-teal-500 transition">
                    {currentTrack.titre}
                  </p>
                  <p className="text-xs theme-text-muted truncate">{currentTrack.artiste}</p>
                </div>
              </Link>

              {/* Bouton Favoris */}
              <button
                onClick={toggleFavorite}
                disabled={loadingFavorite}
                className={`p-2 rounded-full transition-all flex-shrink-0 disabled:opacity-50 ${
                  isFavorite 
                    ? 'text-red-500 hover:text-red-600' 
                    : 'theme-text-muted hover:text-red-500'
                }`}
                title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              >
                <Heart 
                  size={18} 
                  fill={isFavorite ? 'currentColor' : 'none'}
                  className="transition-all"
                />
              </button>

              {/* Bouton Playlist */}
              <button
                onClick={() => {
                  if (!session) {
                    toast.info('Connectez-vous pour gérer vos playlists')
                    router.push('/auth/login')
                    return
                  }
                  setShowPlaylistModal(true)
                }}
                className="p-2 rounded-full transition-all flex-shrink-0 theme-text-muted hover:text-teal-500"
                title="Ajouter à une playlist"
              >
                <ListPlus size={18} />
              </button>

              {/* Contrôles centraux */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={toggleShuffle}
                  className={`p-2 rounded-full transition ${isShuffled ? 'text-teal-400' : 'theme-text-muted hover:theme-text'}`}
                >
                  <Shuffle size={14} />
                </button>
                <button onClick={prevTrack} className="p-2 rounded-full theme-text-muted hover:theme-text transition">
                  <SkipBack size={18} />
                </button>
                <button
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white transition hover:scale-105 active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                </button>
                <button onClick={nextTrack} className="p-2 rounded-full theme-text-muted hover:theme-text transition">
                  <SkipForward size={18} />
                </button>
                <button
                  onClick={toggleRepeat}
                  className={`p-2 rounded-full transition ${repeatMode !== 'none' ? 'text-teal-400' : 'theme-text-muted hover:theme-text'}`}
                >
                  {repeatMode === 'one' ? <Repeat1 size={14} /> : <Repeat size={14} />}
                </button>
              </div>

              {/* Temps + volume + queue */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs theme-text-faint hidden md:block tabular-nums">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
                <button onClick={toggleMute} className="p-1.5 theme-text-muted hover:theme-text transition">
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input
                  type="range" min={0} max={1} step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={e => setVolume(parseFloat(e.target.value))}
                  className="w-16 hidden md:block"
                  style={{ accentColor: '#40E0D0' }}
                />
                <button
                  onClick={() => setShowQueue(p => !p)}
                  className={`p-1.5 rounded-full transition ${showQueue ? 'text-teal-400' : 'theme-text-muted hover:theme-text'}`}
                >
                  <ListMusic size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* File d'attente */}
          {showQueue && queue.length > 0 && (
            <div
              className="absolute bottom-full mb-3 left-1/2 theme-card shadow-2xl overflow-hidden animate-scale-in"
              style={{ transform: 'translateX(-50%)', width: '340px', borderRadius: '16px', maxHeight: '320px', overflowY: 'auto' }}
            >
              <div className="sticky top-0 flex items-center justify-between px-4 py-3 border-b theme-divider"
                   style={{ background: 'var(--bg-card)' }}>
                <span className="font-semibold text-sm theme-text">File d'attente ({queue.length})</span>
                <button onClick={() => setShowQueue(false)} className="theme-text-muted hover:theme-text">
                  <X size={16} />
                </button>
              </div>
              {queue.map((track, i) => (
                <div key={track.id}
                     className={`flex items-center gap-3 px-4 py-2.5 transition theme-hover cursor-pointer
                       ${track.id === currentTrack?.id ? 'border-l-2 border-teal-500' : ''}`}>
                  <span className="text-xs theme-text-faint w-4 text-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${track.id === currentTrack?.id ? 'text-teal-500' : 'theme-text'}`}>
                      {track.titre}
                    </p>
                    <p className="text-xs theme-text-muted truncate">{track.artiste}</p>
                  </div>
                  {track.duree && <span className="text-xs theme-text-faint">{track.duree}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Playlist */}
      {currentTrack && (
        <AddToPlaylistModal
          isOpen={showPlaylistModal}
          onClose={() => setShowPlaylistModal(false)}
          chansonId={currentTrack.id}
          chansonTitre={currentTrack.titre}
        />
      )}

      {/* Mini bouton rouvrir */}
      {!isVisible && currentTrack && (
        <button
          onClick={() => setIsVisible(true)}
          className="fixed bottom-6 left-1/2 z-[9998] flex items-center gap-2
                     px-4 py-2 rounded-full text-white text-sm font-medium
                     shadow-lg hover:scale-105 active:scale-95 transition-all
                     animate-fade-in"
          style={{
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #40E0D0, #0D9488)',
          }}
          title="Rouvrir le lecteur"
        >
          <Music2 size={14} />
          <span className="max-w-[160px] truncate">{currentTrack.titre}</span>
          {isPlaying && (
            <span className="flex gap-0.5 items-end h-4">
              {[1,2,3].map(i => (
                <span key={i} className="w-0.5 bg-white rounded-full animate-pulse"
                      style={{ height: `${8 + i * 3}px`, animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
          )}
        </button>
      )}
    </>
  )
}

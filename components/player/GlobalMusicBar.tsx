'use client'
import ReactPlayer from 'react-player/youtube'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
         Shuffle, Repeat, Repeat1, ListMusic, X, Loader2, Heart, ListPlus,
         ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/lib/toast'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import AddToPlaylistModal from '@/components/modals/AddToPlaylistModal'

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return m + ':' + sec.toString().padStart(2, '0')
}

export default function GlobalMusicBar() {
  const {
    currentTrack, isPlaying, currentTime, duration, volume, isMuted,
    isShuffled, repeatMode, queue, playerError,
    togglePlay, nextTrack, prevTrack, seekTo, setVolume,
    toggleMute, toggleShuffle, toggleRepeat,
    onProgress, onDuration, onEnded, onError, stopPlayer, playerRef
  } = useMusicPlayer()

  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [showQueue, setShowQueue] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [loadingFavorite, setLoadingFavorite] = useState(false)
  const [showPlaylistModal, setShowPlaylistModal] = useState(false)
  const [showFullScreen, setShowFullScreen] = useState(false)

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

  const refetchFavoriteStatus = useCallback(async (trackId: number) => {
    if (!session?.user?.id) return
    try {
      const res = await fetch(
        `/api/favoris?utilisateur_id=${session.user.id}&type_cible=chanson&id_cible=${trackId}`
      )
      if (!res.ok) return
      const data = await res.json()
      setIsFavorite((data.data || []).length > 0)
    } catch {}
  }, [session?.user?.id])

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
        body: JSON.stringify({ type_favori: 'chanson', id_element: currentTrack.id })
      })
      if (response.status === 409) { setIsFavorite(true); return }
      if (!response.ok) throw new Error('Erreur')
      toast.success(isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris')
      await refetchFavoriteStatus(currentTrack.id)
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setLoadingFavorite(false)
    }
  }

  if (!currentTrack) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  const seekBar = (extraClass = '') => (
    <div
      className={`h-1 rounded-full cursor-pointer ${extraClass}`}
      style={{ background: 'var(--bg-surface-2)' }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const ratio = (e.clientX - rect.left) / rect.width
        seekTo(ratio * duration)
      }}
    >
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #40E0D0, #0D9488)' }}
      />
    </div>
  )

  const favoriteBtn = (size = 18) => (
    <button
      onClick={toggleFavorite}
      disabled={loadingFavorite}
      className={'p-2 rounded-full transition-all disabled:opacity-50 min-h-[44px] min-w-[44px] flex items-center justify-center ' + (isFavorite ? 'text-red-500 hover:text-red-600' : 'theme-text-muted hover:text-red-500')}
      title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
    >
      {loadingFavorite
        ? <Loader2 size={size} className="animate-spin" />
        : <Heart size={size} fill={isFavorite ? 'currentColor' : 'none'} className="transition-all" />
      }
    </button>
  )

  const playlistBtn = (size = 18) => (
    <button
      onClick={() => {
        if (!session) {
          toast.info('Connectez-vous pour gérer vos playlists')
          router.push('/auth/login')
          return
        }
        setShowPlaylistModal(true)
      }}
      className="p-2 rounded-full transition-all theme-text-muted hover:text-teal-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
      title="Ajouter à une playlist"
    >
      <ListPlus size={size} />
    </button>
  )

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

      {/* ═══════════════════════════════════
          BARRE MOBILE (< md) — compacte fixe au-dessus de la bottom-nav
      ═══════════════════════════════════ */}
      <div className="lg:hidden fixed bottom-safe-nav left-0 right-0 z-player animate-fade-in rounded-t-xl" style={{ background: 'var(--bg-card)', boxShadow: '0 -2px 20px rgba(0,0,0,0.25)' }}>
        {/* Barre de progression fine */}
        {seekBar('w-full rounded-none')}

        {/* Erreur */}
        {playerError && (
          <div className="px-4 py-1 text-xs text-center font-medium text-white" style={{ background: 'rgba(239,68,68,0.9)' }}>
            {playerError} — <button onClick={nextTrack} className="underline ml-1">Piste suivante</button>
          </div>
        )}

        <div className="flex items-center gap-3 px-4 py-2 h-16">
          {/* Zone cliquable : cover + titre → plein écran */}
          <button
            className="flex items-center gap-3 flex-1 min-w-0 text-left"
            onClick={() => setShowFullScreen(true)}
          >
            <div className="w-10 h-10 rounded-lg flex-shrink-0 overflow-hidden">
              <ImageWithFallback
                src={currentTrack.image_url}
                alt={currentTrack.titre}
                type="chanson"
                className="w-full h-full object-cover"
                iconSize={16}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold theme-text truncate">{currentTrack.titre}</p>
              <p className="text-xs theme-text-muted truncate">{currentTrack.artiste}</p>
            </div>
          </button>

          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            className="w-11 h-11 rounded-full flex items-center justify-center text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>

          {/* Suivant */}
          <button
            onClick={nextTrack}
            className="p-2 theme-text-muted flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <SkipForward size={20} />
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════
          PANNEAU PLEIN ÉCRAN MOBILE
      ═══════════════════════════════════ */}
      {showFullScreen && (
        <div
          className="lg:hidden fixed inset-0 z-modal flex flex-col"
          style={{ background: 'var(--bg-card)' }}
        >
          {/* Header panneau */}
          <div className="flex items-center justify-between px-4 pt-safe pt-6 pb-2">
            <button
              onClick={() => setShowFullScreen(false)}
              className="p-2 theme-text-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <ChevronDown size={28} />
            </button>
            <p className="text-sm font-semibold theme-text">En lecture</p>
            <button
              onClick={() => { stopPlayer(); setShowFullScreen(false) }}
              className="p-2 theme-text-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
              title="Arrêter le lecteur"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cover grande */}
          <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6">
            <div className="w-64 h-64 rounded-2xl overflow-hidden shadow-2xl">
              <ImageWithFallback
                src={currentTrack.image_url}
                alt={currentTrack.titre}
                type="chanson"
                className="w-full h-full object-cover"
                iconSize={64}
              />
            </div>

            {/* Titre + artiste */}
            <div className="text-center w-full">
              <Link
                href={`/chansons/${currentTrack.slug}`}
                onClick={() => setShowFullScreen(false)}
                className="text-xl font-bold theme-text hover:text-teal-500 transition truncate block"
              >
                {currentTrack.titre}
              </Link>
              <p className="text-sm theme-text-muted mt-1">{currentTrack.artiste}</p>
            </div>

            {/* Barre de progression large */}
            <div className="w-full">
              {seekBar('w-full')}
              <div className="flex justify-between mt-1">
                <span className="text-xs theme-text-faint tabular-nums">{formatTime(currentTime)}</span>
                <span className="text-xs theme-text-faint tabular-nums">{formatTime(duration)}</span>
              </div>
            </div>

            {/* Contrôles principaux */}
            <div className="flex items-center gap-2 w-full justify-between">
              <button
                onClick={toggleShuffle}
                className={`p-3 rounded-full transition min-h-[44px] min-w-[44px] flex items-center justify-center ${isShuffled ? 'text-teal-400' : 'theme-text-muted'}`}
              >
                <Shuffle size={20} />
              </button>
              <button onClick={prevTrack} className="p-3 theme-text-muted min-h-[44px] min-w-[44px] flex items-center justify-center">
                <SkipBack size={24} />
              </button>
              <button
                onClick={togglePlay}
                className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
              >
                {isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
              </button>
              <button onClick={nextTrack} className="p-3 theme-text-muted min-h-[44px] min-w-[44px] flex items-center justify-center">
                <SkipForward size={24} />
              </button>
              <button
                onClick={toggleRepeat}
                className={`p-3 rounded-full transition min-h-[44px] min-w-[44px] flex items-center justify-center ${repeatMode !== 'none' ? 'text-teal-400' : 'theme-text-muted'}`}
              >
                {repeatMode === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
              </button>
            </div>

            {/* Ligne secondaire : favoris + volume + queue + playlist */}
            <div className="flex items-center justify-between w-full">
              {favoriteBtn(20)}
              <div className="flex items-center gap-2 flex-1 mx-2">
                <button onClick={toggleMute} className="p-2 theme-text-muted min-h-[44px] flex items-center justify-center">
                  {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  type="range" min={0} max={1} step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={e => setVolume(parseFloat(e.target.value))}
                  className="flex-1"
                  style={{ accentColor: '#40E0D0' }}
                />
              </div>
              <button
                onClick={() => setShowQueue(p => !p)}
                className={`p-2 rounded-full transition min-h-[44px] min-w-[44px] flex items-center justify-center ${showQueue ? 'text-teal-400' : 'theme-text-muted'}`}
              >
                <ListMusic size={20} />
              </button>
              {playlistBtn(20)}
            </div>

            {/* Erreur */}
            {playerError && (
              <div className="w-full px-4 py-2 rounded-xl text-xs text-center font-medium text-white" style={{ background: 'rgba(239,68,68,0.9)' }}>
                {playerError} — <button onClick={nextTrack} className="underline ml-1">Piste suivante</button>
              </div>
            )}
          </div>

          {/* File d'attente mobile (pleine largeur) */}
          {showQueue && (
            <div className="border-t theme-divider max-h-48 overflow-y-auto">
              <div className="sticky top-0 flex items-center justify-between px-4 py-2 border-b theme-divider" style={{ background: 'var(--bg-card)' }}>
                <span className="font-semibold text-sm theme-text">File d'attente ({queue.length})</span>
                <button onClick={() => setShowQueue(false)} className="theme-text-muted p-2 min-h-[44px] flex items-center justify-center">
                  <X size={16} />
                </button>
              </div>
              {queue.map((track, i) => (
                <div
                  key={track.id}
                  className={'flex items-center gap-3 px-4 py-3 theme-hover ' + ((currentTrack && track.id === currentTrack.id) ? 'border-l-2 border-teal-500' : '')}
                >
                  <span className="text-xs theme-text-faint w-4 text-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${(currentTrack && track.id === currentTrack.id) ? 'text-teal-500' : 'theme-text'}`}>{track.titre}</p>
                    <p className="text-xs theme-text-muted truncate">{track.artiste}</p>
                  </div>
                  {track.duree && <span className="text-xs theme-text-faint">{track.duree}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════
          BARRE DESKTOP (md+) — pilule flottante
      ═══════════════════════════════════ */}
      <div
        className="hidden lg:block fixed bottom-6 left-1/2 z-player animate-fade-in"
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
            onClick={stopPlayer}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center shadow-lg text-white hover:scale-110 active:scale-95 transition-all z-10"
            style={{ background: '#374151' }}
            title="Fermer le lecteur"
          >
            <X size={12} />
          </button>

          {/* Barre de progression */}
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
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #40E0D0, #0D9488)' }}
            />
          </div>

          {/* Bandeau erreur */}
          {playerError && (
            <div className="absolute bottom-full left-0 right-0 mb-2 mx-4 px-4 py-2 rounded-xl text-xs text-center font-medium text-white"
                 style={{ background: 'rgba(239,68,68,0.9)', backdropFilter: 'blur(8px)' }}>
              {playerError} — <button onClick={nextTrack} className="underline ml-1">Piste suivante</button>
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
              <div className="min-w-0">
                <p className="text-sm font-semibold theme-text truncate group-hover:text-teal-500 transition">{currentTrack.titre}</p>
                <p className="text-xs theme-text-muted truncate">{currentTrack.artiste}</p>
              </div>
            </Link>

            {/* Favoris */}
            <button
              onClick={toggleFavorite}
              disabled={loadingFavorite}
              className={'p-2 rounded-full transition-all flex-shrink-0 disabled:opacity-50 ' + (isFavorite ? 'text-red-500 hover:text-red-600' : 'theme-text-muted hover:text-red-500')}
              title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              {loadingFavorite ? <Loader2 size={18} className="animate-spin" /> : <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} className="transition-all" />}
            </button>

            {/* Playlist */}
            <button
              onClick={() => {
                if (!session) { toast.info('Connectez-vous pour gérer vos playlists'); router.push('/auth/login'); return }
                setShowPlaylistModal(true)
              }}
              className="p-2 rounded-full transition-all flex-shrink-0 theme-text-muted hover:text-teal-500"
              title="Ajouter à une playlist"
            >
              <ListPlus size={18} />
            </button>

            {/* Contrôles centraux */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={toggleShuffle} className={`p-2 rounded-full transition ${isShuffled ? 'text-teal-400' : 'theme-text-muted hover:theme-text'}`}>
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
              <button onClick={toggleRepeat} className={`p-2 rounded-full transition ${repeatMode !== 'none' ? 'text-teal-400' : 'theme-text-muted hover:theme-text'}`}>
                {repeatMode === 'one' ? <Repeat1 size={14} /> : <Repeat size={14} />}
              </button>
            </div>

            {/* Temps + volume + queue */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs theme-text-faint tabular-nums">{formatTime(currentTime)} / {formatTime(duration)}</span>
              <button onClick={toggleMute} className="p-1.5 theme-text-muted hover:theme-text transition">
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                type="range" min={0} max={1} step={0.05}
                value={isMuted ? 0 : volume}
                onChange={e => setVolume(parseFloat(e.target.value))}
                className="w-16"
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

        {/* File d'attente desktop (340px popover) */}
        {showQueue ? (
          <div
            className="absolute bottom-full mb-3 left-1/2 theme-card shadow-2xl overflow-hidden animate-scale-in"
            style={{ transform: 'translateX(-50%)', width: '340px', borderRadius: '16px', maxHeight: '320px', overflowY: 'auto' }}
          >
            <div className="sticky top-0 flex items-center justify-between px-4 py-3 border-b theme-divider" style={{ background: 'var(--bg-card)' }}>
              <span className="font-semibold text-sm theme-text">File d'attente ({queue.length})</span>
              <button onClick={() => setShowQueue(false)} className="theme-text-muted hover:theme-text">
                <X size={16} />
              </button>
            </div>
            {queue.map((track, i) => (
              <div
                key={track.id}
                className={'flex items-center gap-3 px-4 py-2.5 transition theme-hover cursor-pointer ' + ((currentTrack && track.id === currentTrack.id) ? 'border-l-2 border-teal-500' : '')}
              >
                <span className="text-xs theme-text-faint w-4 text-center">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${(currentTrack && track.id === currentTrack.id) ? 'text-teal-500' : 'theme-text'}`}>{track.titre}</p>
                  <p className="text-xs theme-text-muted truncate">{track.artiste}</p>
                </div>
                {track.duree && <span className="text-xs theme-text-faint">{track.duree}</span>}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Modal Playlist */}
      {currentTrack && (
        <AddToPlaylistModal
          isOpen={showPlaylistModal}
          onClose={() => setShowPlaylistModal(false)}
          chansonId={currentTrack.id}
          chansonTitre={currentTrack.titre}
        />
      )}
    </>
  )
}

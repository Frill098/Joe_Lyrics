'use client'
import ReactPlayer from 'react-player/youtube'
import { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Heart, ListPlus, Loader2 } from 'lucide-react'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { useFavorites } from '@/components/providers/FavoritesProvider'
import { useToast } from '@/lib/toast'
import AddToPlaylistModal from '@/components/modals/AddToPlaylistModal'
import MiniPlayer from '@/components/player/MiniPlayer'
import FullScreenPlayer from '@/components/player/FullScreenPlayer'
import DesktopPlayerBar from '@/components/player/DesktopPlayerBar'
import { cn } from '@/lib/utils'

/**
 * Lecteur global : moteur YouTube caché + interfaces
 * (mobile : mini-lecteur au-dessus des onglets et plein écran ; PC : barre en bas).
 */
export default function GlobalMusicBar() {
  const {
    currentTrack, isPlaying, volume, isMuted,
    onProgress, onDuration, onEnded, onError, playerRef
  } = useMusicPlayer()

  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  // BUG-18 : état partagé, plus de requête à chaque changement de piste
  const { isFavorite: estFavori, toggleFavorite: basculerFavori } = useFavorites()
  const [loadingFavorite, setLoadingFavorite] = useState(false)
  const [showPlaylistModal, setShowPlaylistModal] = useState(false)
  const [showFullScreen, setShowFullScreen] = useState(false)

  const closeFullScreen = useCallback(() => setShowFullScreen(false), [])

  if (!currentTrack) return null

  const requireSession = (message: string) => {
    if (session) return true
    toast.info(message)
    router.push('/auth/login')
    return false
  }

  const isFavorite = estFavori('chanson', currentTrack.id)

  const toggleFavorite = async () => {
    if (!requireSession('Connectez-vous pour ajouter des favoris')) return
    setLoadingFavorite(true)
    // Le provider met à jour l'état tout de suite et revient en arrière si le serveur refuse
    const resultat = await basculerFavori('chanson', currentTrack.id)
    setLoadingFavorite(false)
    if (resultat === null) {
      toast.error('Erreur lors de la mise à jour')
      return
    }
    toast.success(resultat ? 'Ajouté aux favoris' : 'Retiré des favoris')
  }

  const actions = (
    <>
      <button
        type="button"
        onClick={toggleFavorite}
        disabled={loadingFavorite}
        aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        aria-pressed={isFavorite}
        className={cn(
          'min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors disabled:opacity-50',
          isFavorite ? 'text-accent-ink' : 'text-fg-muted hover:text-fg'
        )}
      >
        {loadingFavorite
          ? <Loader2 size={20} className="animate-spin" aria-hidden="true" />
          : <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />}
      </button>
      <button
        type="button"
        onClick={() => { if (requireSession('Connectez-vous pour gérer vos playlists')) setShowPlaylistModal(true) }}
        aria-label="Ajouter à une playlist"
        className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-fg-muted hover:text-fg transition-colors"
      >
        <ListPlus size={20} aria-hidden="true" />
      </button>
    </>
  )

  return (
    <>
      {/* Moteur YouTube caché (son uniquement) */}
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
          config={{ playerVars: { controls: 0 } }}
        />
      </div>

      <MiniPlayer onOpen={() => setShowFullScreen(true)} />
      {showFullScreen && <FullScreenPlayer onClose={closeFullScreen} actions={actions} />}
      <DesktopPlayerBar actions={actions} />

      <AddToPlaylistModal
        isOpen={showPlaylistModal}
        onClose={() => setShowPlaylistModal(false)}
        chansonId={currentTrack.id}
        chansonTitre={currentTrack.titre}
      />
    </>
  )
}

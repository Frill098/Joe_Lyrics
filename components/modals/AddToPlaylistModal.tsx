'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/lib/toast'
import { Plus, Check, Music2 } from 'lucide-react'
import BottomSheet from '@/components/ui/BottomSheet'
import { apiErrorMessage } from '@/lib/api-client'

interface Playlist {
  id_playlist: number
  nom: string
  _count: {
    chansons: number
  }
  /** Renvoyé par l'API quand ?chanson_id est fourni (BUG-19) */
  contientChanson?: boolean
}

interface AddToPlaylistModalProps {
  isOpen: boolean
  onClose: () => void
  chansonId: number
  chansonTitre: string
}

export default function AddToPlaylistModal({
  isOpen,
  onClose,
  chansonId,
  chansonTitre
}: AddToPlaylistModalProps) {
  const { data: session } = useSession()
  const userId = session?.user?.id
  const router = useRouter()
  const toast = useToast()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [selectedPlaylists, setSelectedPlaylists] = useState<Set<number>>(new Set())
  /** Playlists qui contenaient déjà la chanson à l'ouverture : sert à savoir ce qui a changé */
  const [etatInitial, setEtatInitial] = useState<Set<number>>(new Set())
  const [loadError, setLoadError] = useState(false)
  /** Incrémenté par « Réessayer » pour relancer le chargement */
  const [rechargement, setRechargement] = useState(0)
  const [loading, setLoading] = useState(false)
  const [loadingPlaylists, setLoadingPlaylists] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newPlaylistName, setNewPlaylistName] = useState('')

  /**
   * BUG-19 : une seule requête. L'API renvoie `contientChanson` par playlist ; avant, la
   * modale interrogeait `/api/playlists/{id}` une fois par playlist, séquentiellement.
   * ERR-02 : l'état est réinitialisé à chaque ouverture, et une erreur laisse la modale
   * ouverte avec un message plutôt que de la fermer sur un état faux.
   */
  useEffect(() => {
    if (!isOpen || !userId) return

    const controller = new AbortController()
    setLoadingPlaylists(true)
    setLoadError(false)
    setPlaylists([])
    setSelectedPlaylists(new Set())
    setEtatInitial(new Set())

    fetch(`/api/playlists?chanson_id=${chansonId}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const data = await response.json()
        const liste: Playlist[] = data.data ?? []
        setPlaylists(liste)
        const dejaDedans = new Set(
          liste.filter(p => p.contientChanson).map(p => p.id_playlist)
        )
        setSelectedPlaylists(dejaDedans)
        // Mémorisé pour savoir, à l'enregistrement, ce qui a réellement changé
        setEtatInitial(dejaDedans)
      })
      .catch(error => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        console.error('Erreur:', error)
        setLoadError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPlaylists(false)
      })

    return () => controller.abort()
  }, [isOpen, userId, chansonId, rechargement])

  const togglePlaylist = (playlistId: number) => {
    const newSelected = new Set(selectedPlaylists)
    if (newSelected.has(playlistId)) {
      newSelected.delete(playlistId)
    } else {
      newSelected.add(playlistId)
    }
    setSelectedPlaylists(newSelected)
  }

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) {
      toast.error('Le nom de la playlist est requis')
      return
    }

    try {
      const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: newPlaylistName.trim(),
          est_publique: false
        })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la création')
      }

      const data = await response.json()
      const newPlaylist = data.data

      // Ajouter la chanson à la nouvelle playlist
      await addToPlaylist(newPlaylist.id_playlist)

      // La playlist vient d'être créée avec la chanson dedans : on l'ajoute localement
      // plutôt que de recharger toute la liste.
      setPlaylists(prev => [
        { id_playlist: newPlaylist.id_playlist, nom: newPlaylist.nom, _count: { chansons: 1 }, contientChanson: true },
        ...prev,
      ])
      setSelectedPlaylists(prev => new Set(prev).add(newPlaylist.id_playlist))
      setEtatInitial(prev => new Set(prev).add(newPlaylist.id_playlist))
      setNewPlaylistName('')
      setShowCreateForm(false)
      toast.success(`Playlist "${newPlaylist.nom}" créée et chanson ajoutée`)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la création de la playlist')
    }
  }

  const addToPlaylist = async (playlistId: number) => {
    try {
      const response = await fetch(`/api/playlists/${playlistId}/chansons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_chanson: chansonId })
      })

      if (!response.ok) {
        const data = await response.json()
        if (response.status === 409) {
          // Chanson déjà dans la playlist
          return false
        }
        throw new Error(apiErrorMessage(data) || 'Erreur')
      }

      return true
    } catch (error) {
      console.error('Erreur:', error)
      return false
    }
  }

  const removeFromPlaylist = async (playlistId: number) => {
    try {
      const response = await fetch(`/api/playlists/${playlistId}/chansons`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_chanson: chansonId })
      })

      if (!response.ok) {
        throw new Error('Erreur')
      }

      return true
    } catch (error) {
      console.error('Erreur:', error)
      return false
    }
  }

  const handleSave = async () => {
    if (!session) {
      router.push('/auth/login')
      return
    }

    setLoading(true)

    try {
      let addedCount = 0
      let removedCount = 0

      // BUG-19 : plus aucune requête de vérification ici — l'état initial, connu au
      // chargement, suffit à savoir ce qui a changé. L'ancien code comparait deux fois la
      // MÊME valeur (wasSelected et isNowSelected lisaient selectedPlaylists), donc il
      // refaisait une requête par playlist pour retrouver l'information déjà chargée.
      for (const playlist of playlists) {
        const isNowSelected = selectedPlaylists.has(playlist.id_playlist)
        const wasInPlaylist = etatInitial.has(playlist.id_playlist)

        if (isNowSelected && !wasInPlaylist) {
          // Ajouter
          const success = await addToPlaylist(playlist.id_playlist)
          if (success) addedCount++
        } else if (!isNowSelected && wasInPlaylist) {
          // Retirer
          const success = await removeFromPlaylist(playlist.id_playlist)
          if (success) removedCount++
        }
      }

      if (addedCount > 0 || removedCount > 0) {
        const messages = []
        if (addedCount > 0) messages.push(`Ajouté à ${addedCount} playlist${addedCount > 1 ? 's' : ''}`)
        if (removedCount > 0) messages.push(`Retiré de ${removedCount} playlist${removedCount > 1 ? 's' : ''}`)
        toast.success(messages.join(' • '))
      } else {
        toast.info('Aucun changement')
      }

      onClose()
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  if (!session) {
    return (
      <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim bg-opacity-50 animate-fade-in">
        <div className="theme-card shadow-2xl max-w-md w-full p-4 sm:p-6 text-center animate-scale-in rounded-2xl">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 theme-text">Connexion requise</h2>
          <p className="theme-text-muted text-sm sm:text-base mb-4 sm:mb-6">
            Vous devez être connecté pour ajouter des chansons à vos playlists
          </p>
          <div className="flex gap-2 sm:gap-3 justify-center">
            <button
              onClick={onClose}
              className="px-4 sm:px-6 py-2 theme-card theme-hover rounded-lg text-sm sm:text-base transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={() => router.push('/auth/login')}
              className="bg-accent px-4 sm:px-6 py-2 text-accent-contrast rounded-lg text-sm sm:text-base transition-all font-semibold"
            >
              Se connecter
            </button>
          </div>
        </div>
      </div>
    )
  }

  const modalContent = (
    <div className="flex flex-col max-h-[70vh]">
      {/* Subtitle on mobile only (title is in BottomSheet) */}
      <p className="text-xs sm:text-sm theme-text-muted mb-4 md:hidden truncate">{chansonTitre}</p>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {loadingPlaylists ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4"
                 style={{ borderColor: 'var(--primary)' }}></div>
            <p className="theme-text-muted">Chargement...</p>
          </div>
        ) : loadError ? (
          /* ERR-02 : la modale reste ouverte avec un message, au lieu d'afficher une liste
             vide qui laisserait croire que l'utilisateur n'a aucune playlist. */
          <div className="text-center py-8 px-4">
            <p className="theme-text-muted mb-4">Vos playlists n&apos;ont pas pu être chargées.</p>
            <button
              type="button"
              onClick={() => setRechargement(n => n + 1)}
              className="btn-secondary"
            >
              Réessayer
            </button>
          </div>
        ) : playlists.length === 0 ? (
          <div className="text-center py-8">
            <Music2 size={48} className="mx-auto mb-4 theme-text-muted" />
            <p className="theme-text mb-2">Aucune playlist</p>
            <p className="text-sm theme-text-muted mb-4">
              Créez votre première playlist pour commencer
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {playlists.map((playlist) => {
              const isSelected = selectedPlaylists.has(playlist.id_playlist)
              return (
                <button
                  key={playlist.id_playlist}
                  onClick={() => togglePlaylist(playlist.id_playlist)}
                  className={`
                    w-full flex items-center gap-3 p-3 rounded-lg transition-all
                    ${isSelected
                      ? 'border-2 border-accent bg-accent bg-opacity-10'
                      : 'theme-card theme-hover border-2 border-transparent'
                    }
                  `}
                >
                  <div className={`
                    w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0
                    ${isSelected ? 'bg-accent border-accent' : 'theme-divider'}
                  `}>
                    {isSelected && <Check size={14} className="text-accent-contrast" />}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <div className={`font-semibold truncate ${isSelected ? 'theme-text-accent' : 'theme-text'}`}>
                      {playlist.nom}
                    </div>
                    <div className="text-sm theme-text-muted">
                      {playlist._count.chansons} {playlist._count.chansons > 1 ? 'chansons' : 'chanson'}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Create new playlist */}
        <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 theme-divider border-t">
          {showCreateForm ? (
            <div className="space-y-3">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="Nom de la nouvelle playlist"
                className="theme-input"
                maxLength={100}
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleCreatePlaylist()
                  }
                }}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowCreateForm(false)
                    setNewPlaylistName('')
                  }}
                  className="flex-1 px-4 py-2 theme-card theme-hover rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreatePlaylist}
                  disabled={!newPlaylistName.trim()}
                  className="bg-accent flex-1 px-4 py-2 text-accent-contrast rounded-lg transition-all disabled:opacity-50 font-semibold"
                >
                  Créer
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-lg theme-hover transition-colors"
            >
              <Plus size={20} className="theme-text-accent" />
              <span className="font-semibold theme-text">Créer une nouvelle playlist</span>
            </button>
          )}
        </div>
      </div>

      {/* Footer — save/cancel */}
      <div className="pt-4 border-t theme-divider mt-4">
        <div className="flex gap-2 sm:gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 sm:px-6 py-2 theme-card theme-hover rounded-lg text-sm sm:text-base transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={loading || loadingPlaylists}
            className="bg-accent px-4 sm:px-6 py-2 text-accent-contrast rounded-lg text-sm sm:text-base transition-all disabled:opacity-50 font-semibold"
          >
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile: BottomSheet */}
      <div className="md:hidden">
        <BottomSheet
          isOpen={isOpen}
          onClose={onClose}
          title="Ajouter à une playlist"
        >
          {modalContent}
        </BottomSheet>
      </div>

      {/* Desktop: centered modal */}
      {isOpen && (
        <div className="hidden md:flex fixed inset-0 z-modal items-center justify-center p-4 bg-scrim bg-opacity-50 animate-fade-in">
          <div className="theme-card shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden animate-scale-in flex flex-col">
            {/* Header */}
            <div className="p-4 sm:p-6 theme-divider border-b">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0 pr-4">
                  <h2 className="text-xl sm:text-2xl font-bold theme-text truncate">Ajouter à une playlist</h2>
                  <p className="text-xs sm:text-sm theme-text-muted mt-1 truncate">{chansonTitre}</p>
                </div>
                <button
                  onClick={onClose}
                  className="theme-text-muted hover:text-[var(--text-primary)] transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-6 flex-1 overflow-hidden">
              {modalContent}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

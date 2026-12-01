'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import { Play, Pause, MoreVertical, Trash2, Edit, Music2, ArrowLeft, Shuffle, Lock, Globe } from 'lucide-react'
import PlaylistFormModal from '@/components/modals/PlaylistFormModal'
import ConfirmDialog from '@/components/modals/ConfirmDialog'

interface PlaylistDetail {
  id_playlist: number
  nom: string
  description?: string | null
  est_publique: boolean
  date_creation: string
  utilisateur: {
    id_utilisateur: number
    nom: string
    photo_profil?: string | null
  }
  chansons: Array<{
    id: number
    position: number
    date_ajout: string
    chanson: {
      id_chanson: number
      titre: string
      slug: string
      youtube_url?: string | null
      duree?: string | null
      artiste: {
        nom: string
        slug: string
      }
      album?: {
        titre: string
        couverture?: string | null
      } | null
    }
  }>
  _count: {
    chansons: number
  }
}

export default function PlaylistDetailPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const toast = useToast()
  const { playAlbum, currentTrack, isPlaying, togglePlay } = useMusicPlayer()
  
  const [playlist, setPlaylist] = useState<PlaylistDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deletingChansonId, setDeletingChansonId] = useState<number | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?callbackUrl=/playlists')
    } else if (status === 'authenticated' && params.id) {
      fetchPlaylist()
    }
  }, [status, params.id, router])

  const fetchPlaylist = async () => {
    try {
      const response = await fetch(`/api/playlists/${params.id}`)
      if (response.status === 403) {
        toast.error('Vous n\'avez pas accès à cette playlist')
        router.push('/playlists')
        return
      }
      if (!response.ok) {
        throw new Error('Erreur lors du chargement de la playlist')
      }
      const data = await response.json()
      setPlaylist(data.data)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement de la playlist')
      router.push('/playlists')
    } finally {
      setLoading(false)
    }
  }

  const handlePlay = () => {
    if (!playlist) return
    
    const tracks = playlist.chansons
      .filter(pc => pc.chanson.youtube_url)
      .map(pc => ({
        id: pc.chanson.id_chanson,
        titre: pc.chanson.titre,
        artiste: pc.chanson.artiste.nom,
        artisteSlug: pc.chanson.artiste.slug,
        slug: pc.chanson.slug,
        youtube_url: pc.chanson.youtube_url!,
        image_url: pc.chanson.album?.couverture || null,
        duree: pc.chanson.duree || null,
      }))
    
    if (tracks.length > 0) {
      playAlbum(tracks)
      toast.success(`Lecture de ${tracks.length} chanson${tracks.length > 1 ? 's' : ''}`)
    } else {
      toast.error('Aucune chanson disponible pour la lecture')
    }
  }

  const handleShuffle = () => {
    if (!playlist) return
    
    const tracks = playlist.chansons
      .filter(pc => pc.chanson.youtube_url)
      .map(pc => ({
        id: pc.chanson.id_chanson,
        titre: pc.chanson.titre,
        artiste: pc.chanson.artiste.nom,
        artisteSlug: pc.chanson.artiste.slug,
        slug: pc.chanson.slug,
        youtube_url: pc.chanson.youtube_url!,
        image_url: pc.chanson.album?.couverture || null,
        duree: pc.chanson.duree || null,
      }))
    
    // Mélanger les pistes
    const shuffled = [...tracks].sort(() => Math.random() - 0.5)
    
    if (shuffled.length > 0) {
      playAlbum(shuffled)
      toast.success('Lecture aléatoire activée')
    } else {
      toast.error('Aucune chanson disponible pour la lecture')
    }
  }

  const handleRemoveSong = async (id_chanson: number) => {
    try {
      const response = await fetch(`/api/playlists/${params.id}/chansons`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_chanson })
      })

      if (!response.ok) {
        throw new Error('Erreur lors du retrait de la chanson')
      }

      toast.success('Chanson retirée de la playlist')
      fetchPlaylist()
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du retrait de la chanson')
    }
  }

  const handleDeletePlaylist = async () => {
    try {
      const response = await fetch(`/api/playlists/${params.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression')
      }

      toast.success('Playlist supprimée avec succès')
      router.push('/playlists')
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la suppression de la playlist')
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 mx-auto mb-4"
               style={{ borderColor: 'var(--primary)' }}></div>
          <p className="theme-text-muted">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!playlist) {
    return null
  }

  const isPlaylistPlaying = playlist.chansons.some(pc => pc.chanson.id_chanson === currentTrack?.id) && isPlaying

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Header */}
      <div className="relative h-80 overflow-hidden">
        <div className="absolute inset-0"
             style={{ background: 'linear-gradient(to bottom, rgba(64,224,208,0.12), var(--bg-page))' }}></div>
        
        <div className="container mx-auto px-4 h-full flex items-end pb-8 relative">
          <div className="flex items-end gap-6 w-full">
            {/* Playlist Cover */}
            <div className="w-48 h-48 rounded-lg overflow-hidden shadow-2xl flex-shrink-0">
              {playlist.chansons.length > 0 ? (
                <div className="w-full h-full grid grid-cols-2 gap-0.5">
                  {playlist.chansons.slice(0, 4).map((pc, idx) => (
                    pc.chanson.album?.couverture ? (
                      <img
                        key={idx}
                        src={pc.chanson.album.couverture}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        key={idx}
                        className="w-full h-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}
                      >
                        <Music2 className="w-8 h-8 text-white" />
                      </div>
                    )
                  ))}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center"
                     style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                  <Music2 className="w-16 h-16 text-white" />
                </div>
              )}
            </div>

            {/* Playlist Info */}
            <div className="flex-1 pb-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-sm theme-text-muted uppercase tracking-wider">Playlist</span>
                {playlist.est_publique ? (
                  <Globe size={14} className="theme-text-muted" />
                ) : (
                  <Lock size={14} className="theme-text-muted" />
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 theme-text" style={{ fontFamily: 'Montserrat' }}>
                {playlist.nom}
              </h1>
              {playlist.description && (
                <p className="theme-text-muted mb-4">{playlist.description}</p>
              )}
              <div className="flex items-center gap-2 text-sm theme-text-muted">
                <span className="font-semibold theme-text">{playlist.utilisateur.nom}</span>
                <span>•</span>
                <span>{playlist._count.chansons} {playlist._count.chansons > 1 ? 'chansons' : 'chanson'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="theme-header sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/playlists"
              className="p-2 rounded-full theme-hover transition-colors"
              title="Retour"
            >
              <ArrowLeft size={20} className="theme-text" />
            </Link>

            <button 
              onClick={handlePlay}
              disabled={playlist.chansons.length === 0}
              className="px-8 py-3 rounded-full font-semibold flex items-center gap-2 transition-all text-white hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {isPlaylistPlaying ? (
                <>
                  <Pause size={20} />
                  Pause
                </>
              ) : (
                <>
                  <Play size={20} />
                  Écouter
                </>
              )}
            </button>

            <button
              onClick={handleShuffle}
              disabled={playlist.chansons.length === 0}
              className="p-3 rounded-full theme-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Lecture aléatoire"
            >
              <Shuffle size={20} className="theme-text" />
            </button>

            <div className="flex-1"></div>

            <button
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg theme-hover transition-colors"
            >
              <Edit size={18} className="theme-text-muted" />
              <span className="theme-text">Modifier</span>
            </button>

            <button
              onClick={() => setIsDeleteDialogOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg theme-hover transition-colors text-red-500"
            >
              <Trash2 size={18} />
              <span>Supprimer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Songs List */}
      <div className="container mx-auto px-4 py-8">
        {playlist.chansons.length === 0 ? (
          <div className="text-center py-16">
            <Music2 size={64} className="mx-auto mb-4 theme-text-muted" />
            <h2 className="text-2xl font-bold mb-2 theme-text">Playlist vide</h2>
            <p className="theme-text-muted">
              Ajoutez des chansons à cette playlist depuis les pages de chansons
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {playlist.chansons.map((pc, index) => (
              <div
                key={pc.id}
                className="flex items-center gap-4 p-3 rounded-lg theme-hover transition-colors group"
              >
                <span className="theme-text-muted w-8 text-center">{index + 1}</span>
                
                {pc.chanson.album?.couverture ? (
                  <img
                    src={pc.chanson.album.couverture}
                    alt={pc.chanson.titre}
                    className="w-12 h-12 rounded object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded flex items-center justify-center"
                       style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                    <Music2 className="w-6 h-6 text-white" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/chansons/${pc.chanson.slug}`}
                    className="font-semibold theme-text hover:text-teal-600 dark:hover:text-teal-400 transition-colors truncate block"
                  >
                    {pc.chanson.titre}
                  </Link>
                  <Link
                    href={`/artistes/${pc.chanson.artiste.slug}`}
                    className="text-sm theme-text-muted hover:underline truncate block"
                  >
                    {pc.chanson.artiste.nom}
                  </Link>
                </div>

                {pc.chanson.album && (
                  <div className="hidden md:block flex-1 min-w-0">
                    <p className="text-sm theme-text-muted truncate">{pc.chanson.album.titre}</p>
                  </div>
                )}

                <button
                  onClick={() => handleRemoveSong(pc.chanson.id_chanson)}
                  className="opacity-0 group-hover:opacity-100 p-2 rounded-lg theme-hover transition-all text-red-500"
                  title="Retirer de la playlist"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <PlaylistFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          fetchPlaylist()
          setIsEditModalOpen(false)
        }}
        playlist={playlist}
      />

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeletePlaylist}
        title="Supprimer la playlist"
        message={`Êtes-vous sûr de vouloir supprimer la playlist "${playlist.nom}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        type="danger"
      />
    </div>
  )
}

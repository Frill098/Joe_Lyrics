'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Music2, Globe, Lock, Play, Trash2, Pencil, ListMusic } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import PlaylistFormModal from '@/components/modals/PlaylistFormModal'
import ConfirmDialog from '@/components/modals/ConfirmDialog'
import type { Track } from '@/components/providers/MusicPlayerProvider'

interface Playlist {
  id_playlist: number
  nom: string
  description?: string | null
  est_publique: boolean
  date_creation: string
  _count: { chansons: number }
  chansons: Array<{
    chanson: {
      id_chanson: number
      titre: string
      slug: string
      youtube_url?: string | null
      duree?: string | null
      artiste: { nom: string; slug: string }
      album?: { couverture?: string | null } | null
    }
  }>
}

export default function PlaylistsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  const { playAlbum } = useMusicPlayer()

  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null)
  const [deletingPlaylist, setDeletingPlaylist] = useState<Playlist | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login?callbackUrl=/playlists')
    else if (status === 'authenticated') fetchPlaylists()
  }, [status])

  const fetchPlaylists = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/playlists')
      const data = await res.json()
      setPlaylists(data.data || [])
    } catch {
      toast.error('Impossible de charger vos playlists')
    } finally {
      setLoading(false)
    }
  }

  const handlePlay = (playlist: Playlist, e: React.MouseEvent) => {
    e.preventDefault()
    const tracks: Track[] = playlist.chansons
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
      toast.success(`Lecture de "${playlist.nom}"`)
    } else {
      toast.error('Aucune chanson disponible dans cette playlist')
    }
  }

  const handleDelete = async () => {
    if (!deletingPlaylist) return
    setDeletingId(deletingPlaylist.id_playlist)
    try {
      const res = await fetch(`/api/playlists/${deletingPlaylist.id_playlist}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setPlaylists(p => p.filter(pl => pl.id_playlist !== deletingPlaylist.id_playlist))
      toast.success(`"${deletingPlaylist.nom}" supprimée`)
    } catch {
      toast.error('Erreur lors de la suppression')
    } finally {
      setDeletingPlaylist(null)
      setDeletingId(null)
    }
  }

  const PlaylistCover = ({ playlist }: { playlist: Playlist }) => {
    const covers = playlist.chansons
      .map(pc => pc.chanson.album?.couverture)
      .filter(Boolean)
      .slice(0, 4) as string[]

    if (covers.length === 0) {
      return (
        <div className="w-full h-full flex items-center justify-center"
             style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
          <Music2 className="w-12 h-12 text-white opacity-80" />
        </div>
      )
    }
    if (covers.length < 4) {
      return (
        <img src={covers[0]} alt="" className="w-full h-full object-cover" />
      )
    }
    return (
      <div className="w-full h-full grid grid-cols-2 gap-0.5">
        {covers.map((src, i) => (
          <img key={i} src={src} alt="" className="w-full h-full object-cover" />
        ))}
      </div>
    )
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div className="h-8 w-48 rounded-lg animate-pulse" style={{ background: 'var(--bg-surface)' }} />
            <div className="h-10 w-40 rounded-lg animate-pulse" style={{ background: 'var(--bg-surface)' }} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square rounded-xl mb-3" style={{ background: 'var(--bg-surface)' }} />
                <div className="h-4 rounded mb-1" style={{ background: 'var(--bg-surface)' }} />
                <div className="h-3 w-2/3 rounded" style={{ background: 'var(--bg-surface)' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold theme-text" style={{ fontFamily: 'Montserrat' }}>
              Mes Playlists
            </h1>
            <p className="theme-text-muted mt-1">
              {playlists.length} playlist{playlists.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-white transition-all hover:opacity-90 hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            <Plus size={18} />
            Nouvelle playlist
          </button>
        </div>

        {/* Empty state */}
        {playlists.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
                 style={{ background: 'var(--bg-surface)' }}>
              <ListMusic size={40} className="theme-text-muted" />
            </div>
            <h2 className="text-2xl font-bold theme-text mb-2">Aucune playlist</h2>
            <p className="theme-text-muted mb-8 max-w-sm">
              Créez votre première playlist pour organiser vos chansons préférées
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              <Plus size={18} />
              Créer une playlist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {playlists.map(playlist => (
              <div key={playlist.id_playlist} className="group relative">
                <Link href={`/playlists/${playlist.id_playlist}`}>
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-3 shadow-md group-hover:shadow-xl transition-shadow">
                    <PlaylistCover playlist={playlist} />

                    {/* Overlay play */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                      <button
                        onClick={(e) => handlePlay(playlist, e)}
                        disabled={playlist._count.chansons === 0}
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg
                                   opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all
                                   disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                        title="Écouter"
                      >
                        <Play size={20} className="ml-0.5" />
                      </button>
                    </div>

                    {/* Badge public/privé */}
                    <div className="absolute top-2 left-2">
                      {playlist.est_publique ? (
                        <span className="p-1 rounded-full bg-black bg-opacity-50">
                          <Globe size={12} className="text-white" />
                        </span>
                      ) : (
                        <span className="p-1 rounded-full bg-black bg-opacity-50">
                          <Lock size={12} className="text-white" />
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-semibold theme-text truncate group-hover:text-teal-500 transition-colors">
                    {playlist.nom}
                  </h3>
                  <p className="text-sm theme-text-muted">
                    {playlist._count.chansons} {playlist._count.chansons !== 1 ? 'chansons' : 'chanson'}
                  </p>
                </Link>

                {/* Actions (edit/delete) — visibles au hover */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.preventDefault(); setEditingPlaylist(playlist) }}
                    className="p-1.5 rounded-full bg-black bg-opacity-60 text-white hover:bg-opacity-80 transition"
                    title="Modifier"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    onClick={(e) => { e.preventDefault(); setDeletingPlaylist(playlist) }}
                    disabled={deletingId === playlist.id_playlist}
                    className="p-1.5 rounded-full bg-black bg-opacity-60 text-red-400 hover:bg-opacity-80 transition disabled:opacity-50"
                    title="Supprimer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal création */}
      <PlaylistFormModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => { fetchPlaylists(); setShowCreateModal(false) }}
      />

      {/* Modal édition */}
      {editingPlaylist && (
        <PlaylistFormModal
          isOpen={!!editingPlaylist}
          onClose={() => setEditingPlaylist(null)}
          onSuccess={() => { fetchPlaylists(); setEditingPlaylist(null) }}
          playlist={editingPlaylist}
        />
      )}

      {/* Dialog suppression */}
      <ConfirmDialog
        isOpen={!!deletingPlaylist}
        onClose={() => setDeletingPlaylist(null)}
        onConfirm={handleDelete}
        title="Supprimer la playlist"
        message={`Supprimer "${deletingPlaylist?.nom}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        type="danger"
      />
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import { Plus, Music2, Lock, Globe } from 'lucide-react'
import PlaylistFormModal from '@/components/modals/PlaylistFormModal'

interface Playlist {
  id_playlist: number
  nom: string
  description?: string | null
  est_publique: boolean
  date_creation: string
  _count: {
    chansons: number
  }
  chansons: Array<{
    chanson: {
      album?: {
        couverture?: string | null
      } | null
    }
  }>
}

export default function PlaylistsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login?redirect=/playlists')
    } else if (status === 'authenticated') {
      fetchPlaylists()
    }
  }, [status, router])

  const fetchPlaylists = async () => {
    try {
      const response = await fetch('/api/playlists')
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des playlists')
      }
      const data = await response.json()
      setPlaylists(data.data || [])
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des playlists')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSuccess = () => {
    fetchPlaylists()
    setIsModalOpen(false)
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

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 theme-text" style={{ fontFamily: 'Montserrat' }}>
            Mes Playlists
          </h1>
          <p className="theme-text-muted text-lg">
            Créez et gérez vos playlists personnalisées
          </p>
        </div>

        {/* Create Button */}
        <div className="mb-8">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white transition-all hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            <Plus size={20} />
            Nouvelle playlist
          </button>
        </div>

        {/* Playlists Grid */}
        {playlists.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, rgba(64,224,208,0.1), rgba(13,148,136,0.1))' }}>
              <Music2 size={48} className="theme-text-muted" />
            </div>
            <h2 className="text-2xl font-bold mb-2 theme-text">Aucune playlist</h2>
            <p className="theme-text-muted mb-6">
              Créez votre première playlist pour organiser vos chansons préférées
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 rounded-lg font-semibold text-white transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              Créer une playlist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {playlists.map((playlist) => {
              // Générer une image de couverture à partir des 4 premières chansons
              const covers = playlist.chansons
                .slice(0, 4)
                .map(pc => pc.chanson.album?.couverture)
                .filter(Boolean)

              return (
                <Link
                  key={playlist.id_playlist}
                  href={`/playlists/${playlist.id_playlist}`}
                  className="group cursor-pointer"
                >
                  <div className="aspect-square rounded-lg mb-3 overflow-hidden relative theme-card">
                    {covers.length > 0 ? (
                      <div className={`w-full h-full grid ${covers.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-0.5`}>
                        {covers.slice(0, 4).map((cover, idx) => (
                          <img
                            key={idx}
                            src={cover!}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ))}
                        {covers.length < 4 && Array.from({ length: 4 - covers.length }).map((_, idx) => (
                          <div
                            key={`empty-${idx}`}
                            className="w-full h-full flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}
                          >
                            <Music2 className="w-8 h-8 text-white opacity-50" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"
                           style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                        <Music2 className="w-16 h-16 text-white" />
                      </div>
                    )}
                    
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform">
                        <svg className="w-6 h-6 text-black ml-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors mb-1">
                      {playlist.nom}
                    </h3>
                    <div className="flex items-center gap-2 text-sm theme-text-muted">
                      {playlist.est_publique ? (
                        <Globe size={14} />
                      ) : (
                        <Lock size={14} />
                      )}
                      <span>
                        {playlist._count.chansons} {playlist._count.chansons > 1 ? 'chansons' : 'chanson'}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal de création */}
      <PlaylistFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  )
}

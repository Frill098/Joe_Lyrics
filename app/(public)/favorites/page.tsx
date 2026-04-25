'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'
import { Heart, Music2, Mic2 } from 'lucide-react'

export default function FavoritesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [activeTab, setActiveTab] = useState<'chansons' | 'artistes'>('chansons')
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState<{ show: boolean; id: number; name: string }>({ 
    show: false, 
    id: 0, 
    name: '' 
  })

  useEffect(() => {
    if (!session) {
      router.push('/auth/login')
      return
    }
    fetchFavorites()
  }, [session, activeTab])

  const fetchFavorites = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/favoris?type=${activeTab === 'chansons' ? 'chanson' : 'artiste'}`)
      if (response.ok) {
        const data = await response.json()
        setFavorites(data.data || [])
      }
    } catch (error) {
      console.error('Erreur chargement favoris:', error)
      toast.error('Erreur lors du chargement')
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async (id: number) => {
    try {
      const response = await fetch('/api/favoris', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type_favori: activeTab === 'chansons' ? 'chanson' : 'artiste',
          id_element: id
        })
      })

      if (response.ok) {
        toast.success('Retiré des favoris')
        setConfirmDelete({ show: false, id: 0, name: '' })
        fetchFavorites()
      }
    } catch (error) {
      toast.error('Erreur lors du retrait')
    }
  }

  const openConfirmDelete = (id: number, name: string) => {
    setConfirmDelete({ show: true, id, name })
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen py-12" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 theme-text">Mes Favoris</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 theme-divider border-b">
          <button
            onClick={() => setActiveTab('chansons')}
            className={`px-4 py-3 font-semibold flex items-center gap-2 ${
              activeTab === 'chansons'
                ? 'theme-text-accent border-b-2 border-[var(--primary-text)]'
                : 'theme-text-muted hover:text-[var(--text-primary)]'
            }`}
          >
            <Music2 className="w-5 h-5" />
            Chansons
          </button>
          <button
            onClick={() => setActiveTab('artistes')}
            className={`px-4 py-3 font-semibold flex items-center gap-2 ${
              activeTab === 'artistes'
                ? 'theme-text-accent border-b-2 border-[var(--primary-text)]'
                : 'theme-text-muted hover:text-[var(--text-primary)]'
            }`}
          >
            <Mic2 className="w-5 h-5" />
            Artistes
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--primary)] mx-auto"></div>
          </div>
        ) : favorites.length === 0 ? (
          <div className="theme-card p-12 text-center">
            <div className="mb-4 flex justify-center">
              {activeTab === 'chansons' ? (
                <Music2 className="w-16 h-16 theme-text-muted" />
              ) : (
                <Mic2 className="w-16 h-16 theme-text-muted" />
              )}
            </div>
            <h3 className="text-2xl font-bold mb-2 theme-text">Aucun favori</h3>
            <p className="theme-text-muted mb-6">
              {activeTab === 'chansons' 
                ? 'Vous n\'avez pas encore de chanson favorite' 
                : 'Vous ne suivez aucun artiste'}
            </p>
            <Link
              href={`/${activeTab}`}
              className="inline-block px-6 py-3 rounded-lg font-semibold text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {activeTab === 'chansons' ? 'Explorer les chansons' : 'Découvrir les artistes'}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((fav) => (
              <div
                key={fav.id_favori}
                className="theme-card p-4 hover:shadow-[var(--shadow-hover)] transition-all"
              >
                <div className="flex items-center gap-4">
                  {fav.chanson?.image_url || fav.artiste?.photo_url ? (
                    <img
                      src={fav.chanson?.image_url || fav.artiste?.photo_url}
                      alt=""
                      className="w-16 h-16 rounded object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                      {activeTab === 'chansons' ? (
                        <Music2 className="w-8 h-8 text-white" />
                      ) : (
                        <Mic2 className="w-8 h-8 text-white" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/${activeTab}/${fav.chanson?.slug || fav.artiste?.slug}`}
                      className="font-semibold theme-text hover:text-[var(--primary-text)] transition-colors block truncate"
                    >
                      {fav.chanson?.titre || fav.artiste?.nom}
                    </Link>
                    {fav.chanson?.artiste && (
                      <p className="text-sm theme-text-muted truncate">
                        {fav.chanson.artiste.nom}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => openConfirmDelete(
                      fav.id_element,
                      fav.chanson?.titre || fav.artiste?.nom
                    )}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Retirer"
                  >
                    <Heart className="w-5 h-5 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal de confirmation */}
        {confirmDelete.show && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
            <div className="theme-card shadow-2xl max-w-md w-full border border-red-500/30 animate-scale-in">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold theme-text">Retirer des favoris</h3>
                    <p className="text-sm theme-text-muted">Cette action est réversible</p>
                  </div>
                </div>
                
                <p className="theme-text mb-6">
                  Voulez-vous vraiment retirer <span className="font-semibold">"{confirmDelete.name}"</span> de vos favoris ?
                </p>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setConfirmDelete({ show: false, id: 0, name: '' })}
                    className="px-4 py-2 theme-card theme-hover rounded-lg transition"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => handleRemove(confirmDelete.id)}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition font-semibold"
                  >
                    Retirer
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

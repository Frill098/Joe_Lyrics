'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useToast } from '@/lib/toast'

export default function FavoritesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [activeTab, setActiveTab] = useState<'chansons' | 'artistes'>('chansons')
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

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
        fetchFavorites()
      }
    } catch (error) {
      toast.error('Erreur lors du retrait')
    }
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Mes Favoris</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('chansons')}
            className={`px-4 py-3 font-semibold ${
              activeTab === 'chansons'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🎵 Chansons
          </button>
          <button
            onClick={() => setActiveTab('artistes')}
            className={`px-4 py-3 font-semibold ${
              activeTab === 'artistes'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🎤 Artistes
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        ) : favorites.length === 0 ? (
          <div className="bg-gray-800/30 rounded-lg p-12 text-center">
            <div className="text-5xl mb-4">❤️</div>
            <h3 className="text-xl font-bold mb-2">Aucun favori</h3>
            <p className="text-gray-400 mb-6">
              Commencez à ajouter vos {activeTab} préférés !
            </p>
            <Link
              href={`/${activeTab}`}
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold"
            >
              Explorer
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((fav) => (
              <div
                key={fav.id_favori}
                className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-all"
              >
                <div className="flex items-center gap-4">
                  {fav.chanson?.image_url || fav.artiste?.photo_url ? (
                    <img
                      src={fav.chanson?.image_url || fav.artiste?.photo_url}
                      alt=""
                      className="w-16 h-16 rounded object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded flex items-center justify-center">
                      <span className="text-2xl">
                        {activeTab === 'chansons' ? '🎵' : '🎤'}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/${activeTab}/${fav.chanson?.slug || fav.artiste?.slug}`}
                      className="font-semibold hover:text-blue-400 transition-colors block truncate"
                    >
                      {fav.chanson?.titre || fav.artiste?.nom}
                    </Link>
                    {fav.chanson?.artiste && (
                      <p className="text-sm text-gray-400 truncate">
                        {fav.chanson.artiste.nom}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleRemove(fav.id_element)}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Retirer"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

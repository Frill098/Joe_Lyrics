'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import ChansonCard from '@/components/shared/ChansonCard'

interface Chanson {
  id_chanson: number
  slug: string
  titre: string
  youtube_url?: string | null
  est_single: boolean
  artiste: {
    nom: string
    slug: string
  }
  album?: {
    titre: string
    couverture?: string | null
  } | null
}

interface Album {
  id_album: number
  slug: string
  titre: string
  couverture?: string | null
  annee_sortie: number
  artiste: {
    nom: string
    slug: string
  }
}

export default function ChansonsPage() {
  const [chansons, setChansons] = useState<Chanson[]>([])
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'all' | 'singles' | 'albums'>('all')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [chansonsRes, albumsRes] = await Promise.all([
        fetch('/api/chansons'),
        fetch('/api/albums')
      ])

      if (chansonsRes.ok) {
        const chansonsData = await chansonsRes.json()
        setChansons(chansonsData.data || [])
      }

      if (albumsRes.ok) {
        const albumsData = await albumsRes.json()
        setAlbums(albumsData.data || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error)
    } finally {
      setLoading(false)
    }
  }

  // Filtrer les chansons
  const singles = chansons.filter(c => c.est_single)
  const recentSongs = chansons.slice(0, 10) // Sons de la semaine
  const forYou = chansons.slice(0, 8) // Pour vous (recommandations)
  const recentAlbums = albums.slice(0, 6)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header avec navigation */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Découvrir la musique
          </h1>
          
          <div className="flex gap-4 border-b border-gray-700">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 font-semibold transition-colors ${
                activeTab === 'all'
                  ? 'text-white border-b-2 border-blue-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Tout
            </button>
            <button
              onClick={() => setActiveTab('singles')}
              className={`px-4 py-2 font-semibold transition-colors ${
                activeTab === 'singles'
                  ? 'text-white border-b-2 border-blue-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Singles
            </button>
            <button
              onClick={() => setActiveTab('albums')}
              className={`px-4 py-2 font-semibold transition-colors ${
                activeTab === 'albums'
                  ? 'text-white border-b-2 border-blue-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Albums
            </button>
          </div>
        </div>

        {/* Contenu selon l'onglet actif */}
        {activeTab === 'all' && (
          <div className="space-y-12">
            {/* Pour vous */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">Pour vous</h2>
                <Link href="/chansons" className="text-sm text-gray-400 hover:text-white">
                  Voir tout
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {forYou.map(chanson => (
                  <ChansonCard key={chanson.id_chanson} chanson={chanson} variant="large" />
                ))}
              </div>
            </section>

            {/* Sons de la semaine */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">Sons de la semaine</h2>
                <Link href="/chansons" className="text-sm text-gray-400 hover:text-white">
                  Voir tout
                </Link>
              </div>
              <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4">
                {recentSongs.map((chanson, index) => (
                  <div key={chanson.id_chanson} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-700 transition-colors group">
                    <span className="text-gray-400 font-semibold w-6">{index + 1}</span>
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded flex items-center justify-center flex-shrink-0">
                      {chanson.album?.couverture ? (
                        <img src={chanson.album.couverture} alt={chanson.titre} className="w-full h-full object-cover rounded" />
                      ) : (
                        <span className="text-white text-xl">🎵</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/chansons/${chanson.slug}`} className="font-semibold hover:underline block truncate">
                        {chanson.titre}
                      </Link>
                      <Link href={`/artistes/${chanson.artiste.slug}`} className="text-sm text-gray-400 hover:text-white hover:underline">
                        {chanson.artiste.nom}
                      </Link>
                    </div>
                    {chanson.album && (
                      <div className="hidden md:block text-sm text-gray-400 truncate max-w-xs">
                        {chanson.album.titre}
                      </div>
                    )}
                    {chanson.youtube_url && (
                      <button className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white">▶</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Albums récents */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">Albums récents</h2>
                <Link href="/albums" className="text-sm text-gray-400 hover:text-white">
                  Voir tout
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {recentAlbums.map(album => (
                  <Link key={album.id_album} href={`/albums/${album.slug}`}>
                    <div className="group cursor-pointer">
                      <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mb-3 overflow-hidden relative">
                        {album.couverture ? (
                          <img src={album.couverture} alt={album.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-white text-4xl">💿</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white">▶</span>
                          </div>
                        </div>
                      </div>
                      <h3 className="font-semibold text-sm truncate group-hover:underline">{album.titre}</h3>
                      <p className="text-xs text-gray-400 truncate">{album.artiste.nom}</p>
                      <p className="text-xs text-gray-500">{album.annee_sortie}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Singles populaires */}
            {singles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold">Singles populaires</h2>
                  <button onClick={() => setActiveTab('singles')} className="text-sm text-gray-400 hover:text-white">
                    Voir tout
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {singles.slice(0, 8).map(chanson => (
                    <ChansonCard key={chanson.id_chanson} chanson={chanson} variant="large" />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Onglet Singles */}
        {activeTab === 'singles' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {singles.map(chanson => (
              <ChansonCard key={chanson.id_chanson} chanson={chanson} variant="large" />
            ))}
          </div>
        )}

        {/* Onglet Albums */}
        {activeTab === 'albums' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {albums.map(album => (
              <Link key={album.id_album} href={`/albums/${album.slug}`}>
                <div className="group cursor-pointer">
                  <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mb-3 overflow-hidden relative">
                    {album.couverture ? (
                      <img src={album.couverture} alt={album.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-white text-4xl">💿</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white">▶</span>
                      </div>
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm truncate group-hover:underline">{album.titre}</h3>
                  <p className="text-xs text-gray-400 truncate">{album.artiste.nom}</p>
                  <p className="text-xs text-gray-500">{album.annee_sortie}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

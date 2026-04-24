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
      <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="container mx-auto px-4 py-8">
          <p className="text-center theme-text">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header avec navigation */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>
            Découvrir la musique
          </h1>
          
          <div className="flex gap-4 border-b theme-divider">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 font-semibold transition-colors ${
                activeTab === 'all'
                  ? 'theme-text border-b-2'
                  : 'theme-text-muted hover:theme-text'
              }`}
              style={activeTab === 'all' ? { borderBottomColor: 'var(--primary)' } : {}}
            >
              Tout
            </button>
            <button
              onClick={() => setActiveTab('singles')}
              className={`px-4 py-2 font-semibold transition-colors ${
                activeTab === 'singles'
                  ? 'theme-text border-b-2'
                  : 'theme-text-muted hover:theme-text'
              }`}
              style={activeTab === 'singles' ? { borderBottomColor: 'var(--primary)' } : {}}
            >
              Singles
            </button>
            <button
              onClick={() => setActiveTab('albums')}
              className={`px-4 py-2 font-semibold transition-colors ${
                activeTab === 'albums'
                  ? 'theme-text border-b-2'
                  : 'theme-text-muted hover:theme-text'
              }`}
              style={activeTab === 'albums' ? { borderBottomColor: 'var(--primary)' } : {}}
            >
              Albums
            </button>
          </div>
        </div>

        {/* Contenu selon l'onglet actif */}
        {activeTab === 'all' && (
          <div className="space-y-12">
            {/* Pour vous - Grille responsive */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold theme-text" style={{ fontFamily: 'Montserrat' }}>Pour vous</h2>
                <Link href="/chansons" className="text-sm theme-text-muted hover:theme-text">
                  Voir tout
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {forYou.map(chanson => (
                  <ChansonCard key={chanson.id_chanson} chanson={chanson} variant="large" />
                ))}
              </div>
            </section>

            {/* Sons de la semaine */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold theme-text" style={{ fontFamily: 'Montserrat' }}>Sons de la semaine</h2>
                <Link href="/chansons" className="text-sm theme-text-muted hover:theme-text">
                  Voir tout
                </Link>
              </div>
              <div className="theme-card p-4">
                {recentSongs.map((chanson, index) => (
                  <div key={chanson.id_chanson} className="flex items-center gap-4 p-3 rounded-lg theme-hover transition-colors group cursor-pointer"
                       onClick={() => window.location.href = `/chansons/${chanson.slug}`}>
                    <span className="theme-text-muted font-semibold w-6">{index + 1}</span>
                    <div className="w-12 h-12 rounded flex items-center justify-center flex-shrink-0"
                         style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                      {chanson.album?.couverture ? (
                        <img src={chanson.album.couverture} alt={chanson.titre} className="w-full h-full object-cover rounded" />
                      ) : (
                        <span className="text-white text-xl">🎵</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold hover:underline block truncate theme-text">
                        {chanson.titre}
                      </div>
                      <span 
                        onClick={(e) => {
                          e.stopPropagation()
                          window.location.href = `/artistes/${chanson.artiste.slug}`
                        }}
                        className="text-sm theme-text-muted hover:theme-text hover:underline cursor-pointer"
                      >
                        {chanson.artiste.nom}
                      </span>
                    </div>
                    {chanson.album && (
                      <div className="hidden md:block text-sm theme-text-muted truncate max-w-xs">
                        {chanson.album.titre}
                      </div>
                    )}
                    {chanson.youtube_url && (
                      <button 
                        onClick={(e) => e.stopPropagation()}
                        className="w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                        <span className="text-white">▶</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Albums récents - Grille responsive */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold">Albums récents</h2>
                <Link href="/albums" className="text-sm text-gray-400 hover:text-white">
                  Voir tout
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {recentAlbums.map(album => (
                  <div key={album.id_album} className="group cursor-pointer">
                    <Link href={`/albums/${album.slug}`}>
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
                    </Link>
                    <Link href={`/albums/${album.slug}`}>
                      <h3 className="font-semibold text-sm truncate group-hover:underline">{album.titre}</h3>
                    </Link>
                    <p className="text-xs text-gray-400 truncate">{album.artiste.nom}</p>
                    <p className="text-xs text-gray-500">{album.annee_sortie}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Singles populaires - Grille responsive */}
            {singles.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold">Singles populaires</h2>
                  <button onClick={() => setActiveTab('singles')} className="text-sm text-gray-400 hover:text-white">
                    Voir tout
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {singles.slice(0, 8).map(chanson => (
                    <ChansonCard key={chanson.id_chanson} chanson={chanson} variant="large" />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Onglet Singles - Grille 5x1 (mobile: 1, tablette: 2, desktop: 3, large: 5) */}
        {activeTab === 'singles' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {singles.map(chanson => (
              <ChansonCard key={chanson.id_chanson} chanson={chanson} variant="large" />
            ))}
          </div>
        )}

        {/* Onglet Albums - Grille responsive */}
        {activeTab === 'albums' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {albums.map(album => (
              <div key={album.id_album} className="group cursor-pointer">
                <Link href={`/albums/${album.slug}`}>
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
                </Link>
                <Link href={`/albums/${album.slug}`}>
                  <h3 className="font-semibold text-sm truncate group-hover:underline">{album.titre}</h3>
                </Link>
                <p className="text-xs text-gray-400 truncate">{album.artiste.nom}</p>
                <p className="text-xs text-gray-500">{album.annee_sortie}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

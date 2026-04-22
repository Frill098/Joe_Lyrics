'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Album {
  id_album: number
  slug: string
  titre: string
  couverture?: string | null
  annee_sortie: number
  description?: string | null
  artiste: {
    nom: string
    slug: string
  }
  _count: {
    chansons: number
  }
}

export default function AlbumsPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'name'>('recent')

  useEffect(() => {
    fetchAlbums()
  }, [])

  const fetchAlbums = async () => {
    try {
      const response = await fetch('/api/albums')
      if (response.ok) {
        const data = await response.json()
        setAlbums(data.data || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des albums:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAlbums = albums
    .filter(album => 
      album.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      album.artiste.nom.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'recent') return b.annee_sortie - a.annee_sortie
      if (sortBy === 'oldest') return a.annee_sortie - b.annee_sortie
      return a.titre.localeCompare(b.titre)
    })

  const albumsByYear = filteredAlbums.reduce((acc, album) => {
    const year = album.annee_sortie
    if (!acc[year]) acc[year] = []
    acc[year].push(album)
    return acc
  }, {} as Record<number, Album[]>)

  const years = Object.keys(albumsByYear).map(Number).sort((a, b) => b - a)

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-gray-900 to-black text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Albums Gospel
          </h1>
          
          {/* Barre de recherche et filtres */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher un album ou un artiste..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400"
              />
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
            >
              <option value="recent">Plus récents</option>
              <option value="oldest">Plus anciens</option>
              <option value="name">Nom (A-Z)</option>
            </select>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-sm text-gray-400">
            <span>{filteredAlbums.length} albums</span>
            <span>{years.length} années</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Chargement des albums...</p>
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Aucun album trouvé.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {years.map(year => (
              <section key={year}>
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                  <span className="text-purple-400">{year}</span>
                  <span className="text-sm text-gray-500 font-normal">
                    ({albumsByYear[year].length} {albumsByYear[year].length > 1 ? 'albums' : 'album'})
                  </span>
                </h2>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {albumsByYear[year].map(album => (
                    <Link key={album.id_album} href={`/albums/${album.slug}`}>
                      <div className="group cursor-pointer">
                        <div className="aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mb-4 overflow-hidden relative shadow-lg">
                          {album.couverture ? (
                            <img 
                              src={album.couverture} 
                              alt={album.titre} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-white text-6xl">💿</span>
                            </div>
                          )}
                          
                          {/* Overlay au survol */}
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-center">
                              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                <span className="text-white text-2xl">▶</span>
                              </div>
                              <p className="text-xs text-gray-300">{album._count.chansons} chansons</p>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h3 className="font-bold text-base mb-1 truncate group-hover:text-purple-400 transition-colors">
                            {album.titre}
                          </h3>
                          <Link 
                            href={`/artistes/${album.artiste.slug}`}
                            className="text-sm text-gray-400 hover:text-white hover:underline block truncate"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {album.artiste.nom}
                          </Link>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">{album.annee_sortie}</span>
                            <span className="text-xs text-gray-600">•</span>
                            <span className="text-xs text-gray-500">{album._count.chansons} titres</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

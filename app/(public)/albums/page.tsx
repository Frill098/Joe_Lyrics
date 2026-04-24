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
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>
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
                className="theme-input"
              />
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="theme-input"
            >
              <option value="recent">Plus récents</option>
              <option value="oldest">Plus anciens</option>
              <option value="name">Nom (A-Z)</option>
            </select>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-sm theme-text-muted">
            <span>{filteredAlbums.length} albums</span>
            <span>{years.length} années</span>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement des albums...</p>
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Aucun album trouvé.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {years.map(year => (
              <section key={year}>
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-3" style={{ fontFamily: 'Montserrat' }}>
                  <span className="theme-text-accent">{year}</span>
                  <span className="text-sm theme-text-faint font-normal">
                    ({albumsByYear[year].length} {albumsByYear[year].length > 1 ? 'albums' : 'album'})
                  </span>
                </h2>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                  {albumsByYear[year].map(album => (
                    <div key={album.id_album} className="group cursor-pointer">
                      <Link href={`/albums/${album.slug}`}>
                        <div className="aspect-square rounded-lg mb-4 overflow-hidden relative shadow-lg"
                             style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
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
                              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2"
                                   style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                                <span className="text-white text-2xl">▶</span>
                              </div>
                              <p className="text-xs text-gray-300">{album._count.chansons} chansons</p>
                            </div>
                          </div>
                        </div>
                      </Link>
                      
                      <div>
                        <Link href={`/albums/${album.slug}`}>
                          <h3 className="font-bold text-base mb-1 truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                            {album.titre}
                          </h3>
                        </Link>
                        <span 
                          onClick={(e) => {
                            e.stopPropagation()
                            window.location.href = `/artistes/${album.artiste.slug}`
                          }}
                          className="text-sm theme-text-muted hover:theme-text hover:underline block truncate cursor-pointer"
                        >
                          {album.artiste.nom}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs theme-text-faint">{album.annee_sortie}</span>
                          <span className="text-xs theme-text-faint">•</span>
                          <span className="text-xs theme-text-faint">{album._count.chansons} titres</span>
                        </div>
                      </div>
                    </div>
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

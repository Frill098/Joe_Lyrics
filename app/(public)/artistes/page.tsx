'use client'

import { useState, useEffect } from 'react'
import ArtisteCard from '@/components/shared/ArtisteCard'

interface Artiste {
  id_artiste: number
  slug: string
  nom: string
  biographie?: string | null
  photo?: string | null
  genres: string[]
}

// Fonction pour détecter si l'artiste est béninois
const isBeninois = (bio?: string | null, nom?: string): boolean => {
  if (!bio) return false
  const lowerBio = bio.toLowerCase()
  return lowerBio.includes('bénin') || lowerBio.includes('béninois') || 
         lowerBio.includes('cotonou') || lowerBio.includes('porto-novo') ||
         lowerBio.includes('afrique de l\'ouest')
}

export default function ArtistesPage() {
  const [artistes, setArtistes] = useState<Artiste[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState<string>('')
  const [beninoisOnly, setBeninoisOnly] = useState(false)

  useEffect(() => {
    fetchArtistes()
  }, [])

  const fetchArtistes = async () => {
    try {
      const response = await fetch('/api/artistes')
      if (response.ok) {
        const data = await response.json()
        setArtistes(data.data || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des artistes:', error)
    } finally {
      setLoading(false)
    }
  }

  const artistesWithMetadata = artistes.map(artiste => ({
    ...artiste,
    estBeninois: isBeninois(artiste.biographie, artiste.nom)
  }))

  const filteredArtistes = artistesWithMetadata.filter(artiste => {
    const matchesSearch = artiste.nom.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGenre = !selectedGenre || artiste.genres.includes(selectedGenre)
    const matchesBeninois = !beninoisOnly || artiste.estBeninois
    
    return matchesSearch && matchesGenre && matchesBeninois
  })

  const allGenres = Array.from(new Set(artistesWithMetadata.flatMap(a => a.genres)))

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 text-white">Explorer les artistes</h1>
        
        {/* Barre de recherche et filtres */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher des artistes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">🎵 Genre</option>
                {allGenres.sort().map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>

              <button
                onClick={() => setBeninoisOnly(!beninoisOnly)}
                className={`px-4 py-2 rounded-lg border transition-colors ${
                  beninoisOnly 
                    ? 'bg-teal-500 text-white border-teal-500' 
                    : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                }`}
              >
                🎤 Artistes Béninois
              </button>
            </div>
          </div>
        </div>

        {/* Grille d'artistes */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Chargement des artistes...</p>
          </div>
        ) : filteredArtistes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Aucun artiste trouvé.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtistes.map(artiste => (
              <ArtisteCard 
                key={artiste.id_artiste} 
                artiste={{
                  slug: artiste.slug,
                  nom: artiste.nom,
                  bio: artiste.biographie,
                  photo: artiste.photo,
                  genres: artiste.genres,
                  estBeninois: artiste.estBeninois
                }} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

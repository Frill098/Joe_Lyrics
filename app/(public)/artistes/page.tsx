'use client'

import { useState, useEffect } from 'react'
import ArtisteCard from '@/components/shared/ArtisteCard'

interface Artiste {
  id_artiste: number
  slug: string
  nom: string
  biographie?: string | null
  photo?: string | null
}

// Fonction pour extraire des genres depuis la biographie (temporaire)
const extractGenres = (bio?: string | null): string[] => {
  if (!bio) return ['Gospel']
  
  const genres = []
  const lowerBio = bio.toLowerCase()
  
  if (lowerBio.includes('afro-gospel') || lowerBio.includes('afrogospel')) genres.push('Afro-Gospel')
  if (lowerBio.includes('gospel contemporain')) genres.push('Gospel Contemporain')
  if (lowerBio.includes('worship') || lowerBio.includes('louange')) genres.push('Worship')
  if (lowerBio.includes('soul')) genres.push('Soul Gospel')
  if (lowerBio.includes('blues')) genres.push('Blues Gospel')
  if (lowerBio.includes('traditionnel')) genres.push('Gospel Traditionnel')
  if (lowerBio.includes('chorale')) genres.push('Chorale Gospel')
  if (lowerBio.includes('pop')) genres.push('Pop Gospel')
  if (lowerBio.includes('r&b')) genres.push('R&B Gospel')
  if (lowerBio.includes('highlife')) genres.push('Highlife Gospel')
  if (lowerBio.includes('adoration')) genres.push('Adoration')
  if (lowerBio.includes('acoustique')) genres.push('Gospel Acoustique')
  
  return genres.length > 0 ? genres : ['Gospel']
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
    genres: extractGenres(artiste.biographie),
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
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Explorer les artistes</h1>
        
        {/* Barre de recherche et filtres */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher des artistes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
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
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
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
            <p className="text-gray-600">Chargement des artistes...</p>
          </div>
        ) : filteredArtistes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Aucun artiste trouvé.</p>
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

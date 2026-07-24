'use client'

import { useState, useEffect } from 'react'
import ArtisteCard from '@/components/shared/ArtisteCard'
import { Mic2 } from 'lucide-react'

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
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold mb-6 theme-text" style={{ fontFamily: 'Montserrat' }}>Explorer les artistes</h1>
        
        {/* Barre de recherche et filtres */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher des artistes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="theme-input"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="theme-input flex-1 sm:flex-none"
              >
                <option value="">Genre</option>
                {allGenres.sort().map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>

              <button
                onClick={() => setBeninoisOnly(!beninoisOnly)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                  beninoisOnly
                    ? 'text-white border-teal-500'
                    : 'theme-text-muted border-gray-300 dark:border-gray-700 theme-hover'
                }`}
                style={beninoisOnly ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
              >
                <Mic2 size={15} />
                Artistes Béninois
              </button>
            </div>
          </div>
        </div>

        {/* Grille d'artistes - 5x4 (mobile: 2, tablette: 3, desktop: 4, large: 5) */}
        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement des artistes...</p>
          </div>
        ) : filteredArtistes.length === 0 ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Aucun artiste trouvé.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {filteredArtistes.map(artiste => (
              <ArtisteCard 
                key={artiste.id_artiste} 
                artiste={{
                  id_artiste: artiste.id_artiste,
                  slug: artiste.slug,
                  nom: artiste.nom,
                  bio: artiste.biographie,
                  photo: artiste.photo
                }} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

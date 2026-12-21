'use client'

import { useState, useEffect, useRef } from 'react'
import ArtisteCard from '@/components/shared/ArtisteCard'
import { Mic2, Loader2 } from 'lucide-react'

const PAGE_SIZE = 24
const SEARCH_DEBOUNCE_MS = 300

interface Artiste {
  id_artiste: number
  slug: string
  nom: string
  biographie?: string | null
  photo?: string | null
  genres: string[]
}

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

// Détecte si l'artiste est béninois d'après sa biographie
const isBeninois = (bio?: string | null): boolean => {
  if (!bio) return false
  const lowerBio = bio.toLowerCase()
  return lowerBio.includes('bénin') || lowerBio.includes('béninois') ||
         lowerBio.includes('cotonou') || lowerBio.includes('porto-novo') ||
         lowerBio.includes('afrique de l\'ouest')
}

export default function ArtistesPage() {
  const [artistes, setArtistes] = useState<Artiste[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState<string>('')
  const [beninoisOnly, setBeninoisOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const requestId = useRef(0)

  // Recherche différée pour ne pas interroger l'API à chaque frappe
  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [search])

  // Un changement de recherche repart de la première page
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  useEffect(() => {
    const current = ++requestId.current
    const controller = new AbortController()
    setLoading(true)
    setError(false)

    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
    if (debouncedSearch) params.set('search', debouncedSearch)

    fetch(`/api/artistes?${params}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (current !== requestId.current) return
        const items: Artiste[] = data.data?.artistes ?? []
        setArtistes(prev => (page === 1 ? items : [...prev, ...items]))
        setPagination(data.data?.pagination ?? null)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
      .finally(() => {
        if (current === requestId.current) setLoading(false)
      })

    return () => controller.abort()
  }, [page, debouncedSearch])

  // Genre et « béninois » ne sont pas filtrables par l'API : ils s'appliquent donc aux
  // artistes déjà chargés. Le libellé du bouton le rappelle pour éviter toute confusion.
  const visibles = artistes.filter(artiste => {
    const matchesGenre = !selectedGenre || artiste.genres.includes(selectedGenre)
    const matchesBeninois = !beninoisOnly || isBeninois(artiste.biographie)
    return matchesGenre && matchesBeninois
  })

  const allGenres = Array.from(new Set(artistes.flatMap(a => a.genres)))
  const hasMore = pagination !== null && page < pagination.totalPages
  const isFirstLoad = loading && page === 1

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold mb-2 theme-text">Explorer les artistes</h1>
        <p className="theme-text-muted mb-6">
          {pagination ? `${pagination.total.toLocaleString('fr-FR')} artiste(s) au catalogue` : 'Tout le catalogue'}
        </p>

        {/* Barre de recherche et filtres */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher des artistes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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
                    ? 'bg-accent text-accent-contrast border-accent'
                    : 'theme-text-muted border-line-strong theme-hover'
                }`}
              >
                <Mic2 size={15} />
                Artistes Béninois
              </button>
            </div>
          </div>
        </div>

        {/* Grille d'artistes (mobile: 2, tablette: 3, desktop: 4, large: 5) */}
        {isFirstLoad ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement des artistes...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="theme-text-muted mb-3">Les artistes n&apos;ont pas pu être chargés.</p>
            <button type="button" onClick={() => setPage(1)} className="btn-secondary">Réessayer</button>
          </div>
        ) : visibles.length === 0 ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Aucun artiste trouvé.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {visibles.map(artiste => (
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

            <div className="flex justify-center mt-8">
              {hasMore ? (
                <button type="button" onClick={() => setPage(p => p + 1)} disabled={loading} className="btn-secondary">
                  {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                  {loading ? 'Chargement…' : 'Afficher plus'}
                </button>
              ) : (
                pagination && pagination.total > PAGE_SIZE && (
                  <p className="text-sm theme-text-faint">Vous avez tout vu !</p>
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

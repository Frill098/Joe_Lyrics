'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Disc3, Loader2 } from 'lucide-react'
import OptimizedImage from '@/components/shared/OptimizedImage'

const PAGE_SIZE = 24
const SEARCH_DEBOUNCE_MS = 300

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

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
  const router = useRouter()
  const [albums, setAlbums] = useState<Album[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'name'>('recent')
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

    fetch(`/api/albums?${params}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (current !== requestId.current) return
        const items: Album[] = data.data?.albums ?? []
        setAlbums(prev => (page === 1 ? items : [...prev, ...items]))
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

  // Le tri s'applique aux albums déjà chargés (l'API renvoie les plus récents d'abord)
  const filteredAlbums = [...albums].sort((a, b) => {
    if (sortBy === 'recent') return b.annee_sortie - a.annee_sortie
    if (sortBy === 'oldest') return a.annee_sortie - b.annee_sortie
    return a.titre.localeCompare(b.titre)
  })

  const hasMore = pagination !== null && page < pagination.totalPages
  const isFirstLoad = loading && page === 1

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
          <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold mb-6 theme-text flex items-center gap-3">
            <Disc3 size={32} className="theme-text-accent" />
            Albums Gospel
          </h1>
          
          {/* Barre de recherche et filtres */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher un album ou un artiste..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="theme-input"
              />
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="theme-input sm:w-auto"
            >
              <option value="recent">Plus récents</option>
              <option value="oldest">Plus anciens</option>
              <option value="name">Nom (A-Z)</option>
            </select>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-sm theme-text-muted">
            <span>{pagination ? `${pagination.total.toLocaleString('fr-FR')} albums` : `${filteredAlbums.length} albums`}</span>
            <span>{years.length} années</span>
          </div>
        </div>

        {isFirstLoad ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement des albums...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="theme-text-muted mb-3">Les albums n&apos;ont pas pu être chargés.</p>
            <button type="button" onClick={() => setPage(1)} className="btn-secondary">Réessayer</button>
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Aucun album trouvé.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {years.map(year => (
              <section key={year}>
                <h2 className="text-2xl sm:text-3xl font-bold mb-6 flex items-center gap-3">
                  <span className="theme-text-accent">{year}</span>
                  <span className="text-xs sm:text-sm theme-text-faint font-normal">
                    ({albumsByYear[year].length} {albumsByYear[year].length > 1 ? 'albums' : 'album'})
                  </span>
                </h2>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
                  {albumsByYear[year].map(album => (
                    <div key={album.id_album} className="group cursor-pointer">
                      <Link href={`/albums/${album.slug}`}>
                        <div className="bg-accent aspect-square rounded-lg mb-3 overflow-hidden relative shadow-lg">
                          {album.couverture ? (
                            <OptimizedImage 
                              src={album.couverture} 
                              alt={album.titre} 
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Disc3 className="w-16 sm:w-20 h-16 sm:h-20 text-accent-contrast" />
                            </div>
                          )}
                        </div>
                      </Link>
                      
                      <div>
                        <Link href={`/albums/${album.slug}`}>
                          <h3 className="font-bold text-sm mb-1 truncate theme-text group-hover:text-accent-ink transition-colors">
                            {album.titre}
                          </h3>
                        </Link>
                        <span 
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/artistes/${album.artiste.slug}`)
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

            <div className="flex justify-center">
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
          </div>
        )}
      </div>
    </div>
  )
}

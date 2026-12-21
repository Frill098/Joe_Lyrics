'use client'

import { useState, useEffect, useRef } from 'react'
import { Music2, Search, Loader2, X } from 'lucide-react'
import ChansonCard from '@/components/shared/ChansonCard'

const PAGE_SIZE = 24
const SEARCH_DEBOUNCE_MS = 300

type SortOption = 'titre' | 'recent' | 'populaire'

const SORTS: { id: SortOption; label: string }[] = [
  { id: 'titre', label: 'A → Z' },
  { id: 'recent', label: 'Récentes' },
  { id: 'populaire', label: 'Populaires' },
]

interface ChansonItem {
  id_chanson: number
  slug: string
  titre: string
  duree: string | null
  image_url: string | null
  youtube_url: string | null
  est_single: boolean
  artiste: { nom: string; slug: string }
  album: { titre: string; couverture: string | null } | null
}

interface Pagination {
  total: number
  page: number
  totalPages: number
}

export default function ChansonsPage() {
  const [chansons, setChansons] = useState<ChansonItem[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('titre')
  const [singlesOnly, setSinglesOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const requestId = useRef(0)

  // Recherche différée pour ne pas interroger l'API à chaque frappe
  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(id)
  }, [search])

  // Un changement de filtre repart de la première page
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, sort, singlesOnly])

  useEffect(() => {
    const current = ++requestId.current
    const controller = new AbortController()
    setLoading(true)
    setError(false)

    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE), sort })
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (singlesOnly) params.set('singles', 'true')

    fetch(`/api/chansons?${params}`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        const data = await response.json()
        if (current !== requestId.current) return
        const items: ChansonItem[] = data.data?.chansons ?? []
        setChansons(prev => (page === 1 ? items : [...prev, ...items]))
        setPagination(data.data?.pagination ?? null)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
      .finally(() => {
        if (current === requestId.current) setLoading(false)
      })

    return () => controller.abort()
  }, [page, debouncedSearch, sort, singlesOnly])

  const hasMore = pagination !== null && page < pagination.totalPages
  const isFirstLoad = loading && page === 1

  return (
    <div className="container mx-auto px-4 py-6 lg:py-10 page-enter">
      <header className="mb-6 lg:mb-8">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 theme-text">Chansons</h1>
        <p className="theme-text-muted">
          {pagination ? `${pagination.total.toLocaleString('fr-FR')} chanson(s) au catalogue` : 'Tout le catalogue de paroles'}
        </p>
      </header>

      {/* Recherche, tri et filtre */}
      <div className="flex flex-col lg:flex-row gap-3 mb-6 lg:items-center">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted" size={18} aria-hidden="true" />
          <label htmlFor="songs-search" className="sr-only">Rechercher une chanson ou un artiste</label>
          <input
            id="songs-search"
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Titre ou artiste…"
            className="theme-input !pl-10 !pr-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg theme-text-muted"
              aria-label="Effacer la recherche"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 lg:mx-0 lg:px-0" role="group" aria-label="Trier et filtrer">
          {SORTS.map(option => (
            <button key={option.id} type="button" className="chip" aria-pressed={sort === option.id} onClick={() => setSort(option.id)}>
              {option.label}
            </button>
          ))}
          <span className="w-px bg-[var(--border)] mx-1 shrink-0" aria-hidden="true" />
          <button type="button" className="chip" aria-pressed={singlesOnly} onClick={() => setSinglesOnly(v => !v)}>
            Singles uniquement
          </button>
        </div>
      </div>

      {isFirstLoad ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="skeleton aspect-[3/4]" />
          ))}
        </div>
      ) : error && chansons.length === 0 ? (
        <div role="alert" className="theme-card p-8 text-center">
          <p className="theme-text mb-4">Impossible de charger les chansons.</p>
          <button type="button" onClick={() => setPage(1)} className="btn-secondary">Réessayer</button>
        </div>
      ) : chansons.length === 0 ? (
        <div className="theme-card p-10 text-center">
          <Music2 size={40} className="mx-auto mb-3 theme-text-faint" aria-hidden="true" />
          <p className="theme-text font-semibold mb-1">Aucune chanson trouvée</p>
          <p className="theme-text-muted text-sm">
            {debouncedSearch ? 'Essayez un autre mot-clé.' : 'Le catalogue sera bientôt enrichi.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {chansons.map(chanson => (
              <li key={chanson.id_chanson}>
                <ChansonCard chanson={chanson} variant="large" />
              </li>
            ))}
          </ul>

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
  )
}

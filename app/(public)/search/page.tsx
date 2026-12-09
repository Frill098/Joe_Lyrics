'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Music2, Disc3, Mic2, Search } from 'lucide-react'
import { LoadingRegion, SkeletonTrackList } from '@/components/ui/skeleton'
import SearchLoading from './loading'
import SearchForm from '@/components/search/SearchForm'
import OptimizedImage from '@/components/shared/OptimizedImage'

function SearchResults() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  
  const [results, setResults] = useState<any[]>([])
  // Pas de recherche dans l'adresse → rien à charger (sinon le squelette resterait affiché)
  const [loading, setLoading] = useState(Boolean(query))
  const [filter, setFilter] = useState<'all' | 'chanson' | 'album' | 'artiste'>('all')

  useEffect(() => {
    if (query) {
      performSearch()
    }
  }, [query])

  const performSearch = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      if (response.ok) {
        const data = await response.json()
        // L'API renvoie { chansons, albums, artistes, all, pagination } ; `all` = liste plate
        setResults(data.data?.all ?? (Array.isArray(data.data) ? data.data : []))
      }
    } catch (error) {
      console.error('Erreur recherche:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredResults = filter === 'all'
    ? results
    : results.filter(r => r.type === filter)

  const counts = {
    all: results.length,
    chanson: results.filter(r => r.type === 'chanson').length,
    album: results.filter(r => r.type === 'album').length,
    artiste: results.filter(r => r.type === 'artiste').length
  }

  return (
    <div className="min-h-screen py-6 lg:py-12" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <SearchForm key={query} initialQuery={query} />
        {!query ? (
          <p className="theme-text-muted text-center py-12">
            Cherchez une chanson, un artiste, un album ou un passage des paroles.
          </p>
        ) : (
        <>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 theme-text">Résultats de recherche</h1>
        <p className="theme-text-muted mb-6 lg:mb-8">
          {results.length} résultat{results.length > 1 ? 's' : ''} pour « {query} »
        </p>

        {/* Filters */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
              filter === 'all'
                ? 'bg-accent text-accent-contrast'
                : 'theme-card theme-hover'
            }`}
          >
            Tout ({counts.all})
          </button>
          <button
            onClick={() => setFilter('chanson')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              filter === 'chanson'
                ? 'bg-accent text-accent-contrast'
                : 'theme-card theme-hover'
            }`}
          >
            <Music2 className="w-4 h-4" />
            Chansons ({counts.chanson})
          </button>
          <button
            onClick={() => setFilter('album')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              filter === 'album'
                ? 'bg-accent text-accent-contrast'
                : 'theme-card theme-hover'
            }`}
          >
            <Disc3 className="w-4 h-4" />
            Albums ({counts.album})
          </button>
          <button
            onClick={() => setFilter('artiste')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              filter === 'artiste'
                ? 'bg-accent text-accent-contrast'
                : 'theme-card theme-hover'
            }`}
          >
            <Mic2 className="w-4 h-4" />
            Artistes ({counts.artiste})
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <LoadingRegion>
            <SkeletonTrackList count={6} />
          </LoadingRegion>
        ) : filteredResults.length === 0 ? (
          <div className="theme-card p-12 text-center">
            <div className="mb-4 flex justify-center">
              <Search className="w-12 h-12 theme-text-muted" />
            </div>
            <h3 className="text-xl font-bold mb-2 theme-text">Aucun résultat</h3>
            <p className="theme-text-muted">
              Essayez avec d'autres mots-clés
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResults.map((result) => (
              <Link
                key={`${result.type}-${result.id}`}
                href={`/${result.type === 'chanson' ? 'chansons' : result.type === 'album' ? 'albums' : 'artistes'}/${result.slug}`}
                className="theme-card p-4 hover:shadow-[var(--shadow-hover)] transition-all"
              >
                <div className="flex items-center gap-4">
                  {result.image ? (
                    <OptimizedImage sizes="64px"
                      src={result.image}
                      alt={result.titre || result.nom}
                      className="w-16 h-16 rounded object-cover"
                    />
                  ) : (
                    <div className="bg-accent w-16 h-16 rounded flex items-center justify-center">
                      {result.type === 'chanson' ? (
                        <Music2 className="w-8 h-8 text-accent-contrast" />
                      ) : result.type === 'album' ? (
                        <Disc3 className="w-8 h-8 text-accent-contrast" />
                      ) : (
                        <Mic2 className="w-8 h-8 text-accent-contrast" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate theme-text">
                      {result.titre || result.nom}
                    </p>
                    {result.subtitle && (
                      <p className="text-sm theme-text-muted truncate">
                        {result.subtitle}
                      </p>
                    )}
                    <p className="text-xs theme-text-faint mt-1">
                      {result.type === 'chanson' ? 'Chanson' : result.type === 'album' ? 'Album' : 'Artiste'}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
        </>
        )}
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchLoading />}>
      <SearchResults />
    </Suspense>
  )
}

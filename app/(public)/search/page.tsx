'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Music2, Disc3, Mic2, Search } from 'lucide-react'

function SearchResults() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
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
    <div className="min-h-screen py-12" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-2 theme-text">Résultats de recherche</h1>
        <p className="theme-text-muted mb-8">
          {results.length} résultat{results.length > 1 ? 's' : ''} pour "{query}"
        </p>

        {/* Filters */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
              filter === 'all'
                ? 'text-white'
                : 'theme-card theme-hover'
            }`}
            style={filter === 'all' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
          >
            Tout ({counts.all})
          </button>
          <button
            onClick={() => setFilter('chanson')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              filter === 'chanson'
                ? 'text-white'
                : 'theme-card theme-hover'
            }`}
            style={filter === 'chanson' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
          >
            <Music2 className="w-4 h-4" />
            Chansons ({counts.chanson})
          </button>
          <button
            onClick={() => setFilter('album')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              filter === 'album'
                ? 'text-white'
                : 'theme-card theme-hover'
            }`}
            style={filter === 'album' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
          >
            <Disc3 className="w-4 h-4" />
            Albums ({counts.album})
          </button>
          <button
            onClick={() => setFilter('artiste')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              filter === 'artiste'
                ? 'text-white'
                : 'theme-card theme-hover'
            }`}
            style={filter === 'artiste' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
          >
            <Mic2 className="w-4 h-4" />
            Artistes ({counts.artiste})
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--primary)] mx-auto"></div>
          </div>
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
                    <img
                      src={result.image}
                      alt={result.titre || result.nom}
                      className="w-16 h-16 rounded object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                      {result.type === 'chanson' ? (
                        <Music2 className="w-8 h-8 text-white" />
                      ) : result.type === 'album' ? (
                        <Disc3 className="w-8 h-8 text-white" />
                      ) : (
                        <Mic2 className="w-8 h-8 text-white" />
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
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen py-12" style={{ backgroundColor: 'var(--bg-page)' }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--primary)] mx-auto"></div>
          </div>
        </div>
      </div>
    }>
      <SearchResults />
    </Suspense>
  )
}

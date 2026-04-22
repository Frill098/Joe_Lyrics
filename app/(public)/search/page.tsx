'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function SearchPage() {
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
        setResults(data.data || [])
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
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black py-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-2">Résultats de recherche</h1>
        <p className="text-gray-400 mb-8">
          {results.length} résultat{results.length > 1 ? 's' : ''} pour "{query}"
        </p>

        {/* Filters */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Tout ({counts.all})
          </button>
          <button
            onClick={() => setFilter('chanson')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap ${
              filter === 'chanson'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            🎵 Chansons ({counts.chanson})
          </button>
          <button
            onClick={() => setFilter('album')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap ${
              filter === 'album'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            💿 Albums ({counts.album})
          </button>
          <button
            onClick={() => setFilter('artiste')}
            className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap ${
              filter === 'artiste'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            🎤 Artistes ({counts.artiste})
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="bg-gray-800/30 rounded-lg p-12 text-center">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-xl font-bold mb-2">Aucun résultat</h3>
            <p className="text-gray-400">
              Essayez avec d'autres mots-clés
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResults.map((result) => (
              <Link
                key={`${result.type}-${result.id}`}
                href={`/${result.type === 'chanson' ? 'chansons' : result.type === 'album' ? 'albums' : 'artistes'}/${result.slug}`}
                className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 hover:border-gray-600 hover:bg-gray-800/70 transition-all"
              >
                <div className="flex items-center gap-4">
                  {result.image ? (
                    <img
                      src={result.image}
                      alt={result.titre || result.nom}
                      className="w-16 h-16 rounded object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded flex items-center justify-center">
                      <span className="text-2xl">
                        {result.type === 'chanson' ? '🎵' : result.type === 'album' ? '💿' : '🎤'}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">
                      {result.titre || result.nom}
                    </p>
                    {result.subtitle && (
                      <p className="text-sm text-gray-400 truncate">
                        {result.subtitle}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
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

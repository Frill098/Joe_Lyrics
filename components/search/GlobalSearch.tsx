'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X, Music2, Disc3, Mic2, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface SearchResult {
  type: 'chanson' | 'album' | 'artiste'
  id: number
  slug: string
  titre?: string
  nom?: string
  subtitle?: string
  image?: string
}

export default function GlobalSearch() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      return
    }

    const timeoutId = setTimeout(() => {
      performSearch()
    }, 300)

    return () => clearTimeout(timeoutId)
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

  const handleResultClick = () => {
    setIsOpen(false)
    setQuery('')
    setResults([])
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'chanson': return <Music2 size={16} style={{ color: '#40E0D0' }} />
      case 'album': return <Disc3 size={16} style={{ color: '#FFD700' }} />
      case 'artiste': return <Mic2 size={16} style={{ color: '#FF7F50' }} />
      default: return null
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'chanson': return 'Chanson'
      case 'album': return 'Album'
      case 'artiste': return 'Artiste'
      default: return ''
    }
  }

  return (
    <div ref={searchRef} className="relative">
      {/* Search Input */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#708090' }} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder="Rechercher..."
          className="w-full md:w-80 pl-10 pr-10 py-2 rounded-full border focus:outline-none focus:ring-2 transition-all"
          style={{ 
            borderColor: 'rgba(64,224,208,0.3)',
            background: 'rgba(255,255,255,0.9)'
          }}
        />
        {query && (
          <button
            onClick={() => {
              setQuery('')
              setResults([])
              inputRef.current?.focus()
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={16} style={{ color: '#708090' }} />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && (query.length >= 2 || results.length > 0) && (
        <div className="absolute top-full mt-2 w-full md:w-96 glass-card max-h-96 overflow-y-auto shadow-xl">
          {loading ? (
            <div className="p-4 text-center">
              <Loader2 size={24} className="animate-spin mx-auto" style={{ color: '#40E0D0' }} />
            </div>
          ) : results.length === 0 ? (
            <div className="p-4 text-center" style={{ color: '#708090' }}>
              {query.length >= 2 ? 'Aucun résultat trouvé' : 'Tapez au moins 2 caractères'}
            </div>
          ) : (
            <div className="py-2">
              {results.map((result) => (
                <Link
                  key={`${result.type}-${result.id}`}
                  href={`/${result.type === 'chanson' ? 'chansons' : result.type === 'album' ? 'albums' : 'artistes'}/${result.slug}`}
                  onClick={handleResultClick}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-teal-50 transition-colors"
                >
                  {result.image ? (
                    <img
                      src={result.image}
                      alt={result.titre || result.nom}
                      className="w-12 h-12 rounded object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded flex items-center justify-center"
                         style={{ background: 'rgba(64,224,208,0.15)' }}>
                      {getIcon(result.type)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate" style={{ color: '#000080' }}>
                      {result.titre || result.nom}
                    </p>
                    {result.subtitle && (
                      <p className="text-sm truncate" style={{ color: '#708090' }}>
                        {result.subtitle}
                      </p>
                    )}
                    <p className="text-xs" style={{ color: '#40E0D0' }}>
                      {getTypeLabel(result.type)}
                    </p>
                  </div>
                </Link>
              ))}

              {results.length > 0 && (
                <Link
                  href={`/search?q=${encodeURIComponent(query)}`}
                  onClick={handleResultClick}
                  className="block px-4 py-3 text-center text-sm font-medium border-t transition-colors hover:bg-teal-50"
                  style={{ 
                    color: '#40E0D0',
                    borderColor: 'rgba(64,224,208,0.2)'
                  }}
                >
                  Voir tous les résultats ({results.length})
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

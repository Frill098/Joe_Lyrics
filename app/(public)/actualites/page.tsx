'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Newspaper, Filter, ExternalLink, ArrowRight } from 'lucide-react'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

type SourceFilter = 'all' | 'interne' | 'externe'

interface Article {
  id: string
  slug: string
  titre: string
  contenu: string
  date_publication: string
  auteur: string
  source: 'interne' | 'externe'
  image_url?: string
  url?: string
}

export default function ActualitesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all')

  useEffect(() => {
    fetchArticles()
  }, [sourceFilter])

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/actualites?source=${sourceFilter}&limit=20`)
      if (response.ok) {
        const data = await response.json()
        setArticles(data.data?.articles || [])
      }
    } catch (error) {
      console.error('Erreur lors du chargement des articles:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 theme-text flex items-center gap-3" style={{ fontFamily: 'Montserrat' }}>
            <Newspaper size={32} className="theme-text-accent" />
            Actualités Gospel
          </h1>
          <p className="theme-text-muted text-sm sm:text-base">Restez informé des dernières nouvelles de la scène gospel béninoise</p>
        </div>

        {/* Filtres */}
        <div className="mb-6 flex flex-wrap gap-2 sm:gap-3">
          <button
            onClick={() => setSourceFilter('all')}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base font-medium transition-all flex items-center gap-2 ${
              sourceFilter === 'all'
                ? 'bg-teal-600 text-white shadow-md'
                : 'theme-card theme-text hover:shadow-md'
            }`}
          >
            <Filter className="w-4 h-4" />
            Tous
          </button>
          <button
            onClick={() => setSourceFilter('interne')}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base font-medium transition-all flex items-center gap-2 ${
              sourceFilter === 'interne'
                ? 'bg-teal-600 text-white shadow-md'
                : 'theme-card theme-text hover:shadow-md'
            }`}
          >
            <Newspaper className="w-4 h-4" />
            <span className="hidden sm:inline">Rédaction JoeLyrics</span>
            <span className="sm:hidden">Rédaction</span>
          </button>
          <button
            onClick={() => setSourceFilter('externe')}
            className={`px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base font-medium transition-all flex items-center gap-2 ${
              sourceFilter === 'externe'
                ? 'bg-teal-600 text-white shadow-md'
                : 'theme-card theme-text hover:shadow-md'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            Presse
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="theme-text-muted">Chargement des articles...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 theme-card">
            <div className="mb-4 flex justify-center">
              <Newspaper className="w-16 h-16 theme-text-muted" />
            </div>
            <h2 className="text-2xl font-bold mb-2 theme-text" style={{ fontFamily: 'Montserrat' }}>Aucun article pour le moment</h2>
            <p className="theme-text-muted">Les actualités seront bientôt disponibles ici.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {articles.map(article => {
              const isExternal = article.source === 'externe'
              const articleLink: string = isExternal ? (article.url ?? '#') : `/actualites/${article.slug}`
              const linkProps = isExternal
                ? { href: articleLink, target: '_blank', rel: 'noopener noreferrer' }
                : { href: articleLink }

              return (
                <Link key={article.id} {...linkProps}>
                  <article className="theme-card hover:shadow-xl transition-shadow overflow-hidden group cursor-pointer h-full flex flex-col relative">
                    {/* Badge source */}
                    <div className="absolute top-2 right-2 z-10">
                      {isExternal ? (
                        <span className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full flex items-center gap-1">
                          <ExternalLink className="w-3 h-3" />
                          Presse
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-teal-600 text-white text-xs font-medium rounded-full flex items-center gap-1">
                          <Newspaper className="w-3 h-3" />
                          Rédaction
                        </span>
                      )}
                    </div>

                    {/* Image */}
                    <div className="aspect-video relative overflow-hidden">
                      <ImageWithFallback
                        src={article.image_url}
                        alt={article.titre}
                        type="article"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    
                    <div className="p-4 sm:p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs sm:text-sm theme-text-muted mb-3">
                        <span className="truncate">{formatDate(article.date_publication)}</span>
                        <span>•</span>
                        <span className="truncate">Par {article.auteur}</span>
                      </div>
                      
                      <h2 className="text-base sm:text-xl font-bold mb-3 theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2"
                          style={{ fontFamily: 'Montserrat' }}>
                        {article.titre}
                      </h2>
                      
                      <p className="theme-text-muted text-xs sm:text-sm line-clamp-3 flex-1">
                        {article.contenu.replace(/<[^>]*>/g, '')}
                      </p>
                      
                      <div className="mt-3 sm:mt-4 font-medium text-xs sm:text-sm flex items-center gap-1 group-hover:gap-2 transition-all theme-text-accent">
                        {isExternal ? 'Lire sur le site' : 'Lire la suite'}
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Newspaper } from 'lucide-react'

interface Article {
  id_article: number
  slug: string
  titre: string
  contenu: string
  date_publication: string
  utilisateur: {
    nom: string
  }
}

export default function ActualitesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchArticles()
  }, [])

  const fetchArticles = async () => {
    try {
      const response = await fetch('/api/articles')
      if (response.ok) {
        const data = await response.json()
        setArticles(data.data || [])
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
          <h1 className="text-4xl font-bold mb-2 theme-text" style={{ fontFamily: 'Montserrat' }}>Actualités Gospel</h1>
          <p className="theme-text-muted">Restez informé des dernières nouvelles de la scène gospel béninoise</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {articles.map(article => (
              <Link key={article.id_article} href={`/actualites/${article.slug}`}>
                <article className="theme-card hover:shadow-xl transition-shadow overflow-hidden group cursor-pointer h-full">
                  <div className="aspect-video relative overflow-hidden"
                       style={{ background: 'linear-gradient(135deg, #0D9488, #40E0D0)' }}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Newspaper className="w-24 h-24 text-white" />
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm theme-text-muted mb-3">
                      <span>{formatDate(article.date_publication)}</span>
                      <span>•</span>
                      <span>Par {article.utilisateur.nom}</span>
                    </div>
                    
                    <h2 className="text-xl font-bold mb-3 theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-2"
                        style={{ fontFamily: 'Montserrat' }}>
                      {article.titre}
                    </h2>
                    
                    <p className="theme-text-muted text-sm line-clamp-3">
                      {article.contenu.replace(/<[^>]*>/g, '')}
                    </p>
                    
                    <div className="mt-4 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all theme-text-accent">
                      Lire la suite
                      <span>→</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

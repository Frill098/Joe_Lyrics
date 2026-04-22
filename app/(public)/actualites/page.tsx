'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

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
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Actualités Gospel</h1>
          <p className="text-gray-600">Restez informé des dernières nouvelles de la scène gospel béninoise</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Chargement des articles...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <div className="text-6xl mb-4">📰</div>
            <h2 className="text-2xl font-bold mb-2">Aucun article pour le moment</h2>
            <p className="text-gray-600">Les actualités seront bientôt disponibles ici.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map(article => (
              <Link key={article.id_article} href={`/actualites/${article.slug}`}>
                <article className="bg-white rounded-lg shadow hover:shadow-xl transition-shadow overflow-hidden group cursor-pointer h-full">
                  <div className="aspect-video bg-gradient-to-br from-blue-400 to-purple-500 relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white text-6xl">📰</span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <span>{formatDate(article.date_publication)}</span>
                      <span>•</span>
                      <span>Par {article.utilisateur.nom}</span>
                    </div>
                    
                    <h2 className="text-xl font-bold mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {article.titre}
                    </h2>
                    
                    <p className="text-gray-600 text-sm line-clamp-3">
                      {article.contenu.replace(/<[^>]*>/g, '')}
                    </p>
                    
                    <div className="mt-4 text-blue-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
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

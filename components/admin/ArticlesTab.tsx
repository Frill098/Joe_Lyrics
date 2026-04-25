'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { Plus, Edit2, Trash2, FileText, Eye } from 'lucide-react'
import Link from 'next/link'
import ArticleFormModal from '@/components/modals/ArticleFormModal'

interface Article {
  id_article: number
  titre: string
  slug: string
  contenu: string
  image_url?: string | null
  date_publication: string
  utilisateur: {
    id_utilisateur: number
    nom: string
  }
}

export default function ArticlesTab() {
  const toast = useToast()
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)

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
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des articles')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (slug: string, titre: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'article "${titre}" ?`)) {
      return
    }

    try {
      const response = await fetch(`/api/articles/${slug}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Article supprimé')
        fetchArticles()
      } else {
        toast.error('Erreur lors de la suppression')
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const handleEdit = (article: Article) => {
    setSelectedArticle(article)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedArticle(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold theme-text">Gestion des Articles</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
        >
          <Plus size={20} />
          Nouvel article
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Total articles</p>
          <p className="text-2xl font-bold theme-text">{articles.length}</p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Ce mois-ci</p>
          <p className="text-2xl font-bold theme-text">
            {articles.filter(a => {
              const date = new Date(a.date_publication)
              const now = new Date()
              return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
            }).length}
          </p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Avec image</p>
          <p className="text-2xl font-bold theme-text">
            {articles.filter(a => a.image_url).length}
          </p>
        </div>
      </div>

      {/* Articles Grid */}
      {articles.length === 0 ? (
        <div className="theme-card p-12 text-center">
          <FileText size={48} className="mx-auto mb-4 theme-text-muted" />
          <p className="theme-text-muted mb-4">Aucun article pour le moment</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            <Plus size={20} />
            Créer le premier article
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <div key={article.id_article} className="theme-card overflow-hidden group">
              {/* Image */}
              <div className="aspect-video overflow-hidden"
                   style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                {article.image_url ? (
                  <img
                    src={article.image_url}
                    alt={article.titre}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FileText size={48} className="text-white opacity-50" />
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-bold text-lg theme-text mb-2 line-clamp-2">
                  {article.titre}
                </h3>
                <p className="text-sm theme-text-muted mb-3 line-clamp-3">
                  {truncateText(article.contenu, 120)}
                </p>
                <div className="flex items-center justify-between text-xs theme-text-faint mb-4">
                  <span>Par {article.utilisateur.nom}</span>
                  <span>{formatDate(article.date_publication)}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    href={`/actualites/${article.slug}`}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg theme-hover text-sm"
                  >
                    <Eye size={16} />
                    Voir
                  </Link>
                  <button
                    onClick={() => handleEdit(article)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg theme-hover text-sm"
                  >
                    <Edit2 size={16} />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(article.slug, article.titre)}
                    className="px-3 py-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 text-sm"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <ArticleFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={() => {
          fetchArticles()
          handleCloseModal()
        }}
        article={selectedArticle}
      />
    </div>
  )
}

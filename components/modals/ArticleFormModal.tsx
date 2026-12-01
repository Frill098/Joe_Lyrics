'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import ImageUploadButton from '@/components/admin/ImageUploadButton'
import { apiErrorMessage } from '@/lib/api-client'

interface ArticleFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  article?: {
    id_article: number
    titre: string
    slug: string
    contenu: string
    image_url?: string | null
  } | null
}

export default function ArticleFormModal({
  isOpen,
  onClose,
  onSuccess,
  article
}: ArticleFormModalProps) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    titre: '',
    slug: '',
    contenu: '',
    image_url: ''
  })

  useEffect(() => {
    if (article) {
      setFormData({
        titre: article.titre,
        slug: article.slug || '',
        contenu: article.contenu,
        image_url: article.image_url || ''
      })
    } else {
      setFormData({
        titre: '',
        slug: '',
        contenu: '',
        image_url: ''
      })
    }
  }, [article, isOpen])

  const slugify = (text: string) =>
    text.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/\s+/g, '-').replace(/-+/g, '-')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        ...formData,
        image_url: formData.image_url || null
      }

      const url = article 
        ? `/api/articles/${article.slug}`
        : '/api/articles'
      
      const method = article ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la sauvegarde')
      }

      toast.success(
        article 
          ? 'Article modifié avec succès' 
          : 'Article créé avec succès'
      )
      onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(error.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
      <div className="theme-card shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="p-6 theme-divider border-b sticky top-0"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold theme-text">
              {article ? 'Modifier l\'article' : 'Nouvel article'}
            </h2>
            <button
              onClick={onClose}
              className="theme-text-muted hover:text-[var(--text-primary)] transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Titre */}
          <div>
            <label htmlFor="titre" className="block text-sm font-medium theme-text mb-2">
              Titre de l'article <span className="text-red-500">*</span>
            </label>
            <input
              id="titre"
              type="text"
              required
              value={formData.titre}
              onChange={(e) => {
                const titre = e.target.value
                setFormData(prev => ({
                  ...prev,
                  titre,
                  slug: article ? prev.slug : slugify(titre)
                }))
              }}
              className="theme-input"
              placeholder="Ex: Nouvelle sortie d'album"
            />
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="slug" className="block text-sm font-medium theme-text mb-2">
              Slug (URL) <span className="text-red-500">*</span>
            </label>
            <input
              id="slug"
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              className="theme-input font-mono text-sm"
              placeholder="ex: nouvelle-sortie-album"
              pattern="^[a-z0-9-]+$"
              title="Lettres minuscules, chiffres et tirets uniquement"
            />
          </div>

          {/* Image de l'article */}
          <div>
            <label htmlFor="image_url" className="block text-sm font-medium theme-text mb-2">
              Image de l'article
            </label>
            <div className="flex gap-2">
              <input
                id="image_url"
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                className="theme-input flex-1"
                placeholder="https://exemple.com/image.jpg"
              />
              <ImageUploadButton
                type="article"
                slug={formData.slug || 'temp'}
                onUploadSuccess={(url) => {
                  setFormData(prev => ({ ...prev, image_url: url }))
                  toast.success('Image uploadée avec succès')
                }}
                onUploadError={(error) => toast.error(error)}
              />
            </div>
            <p className="text-xs theme-text-faint mt-1">
              URL de l'image ou cliquez sur l'icône pour uploader depuis votre ordinateur
            </p>
          </div>

          {/* Contenu */}
          <div>
            <label htmlFor="contenu" className="block text-sm font-medium theme-text mb-2">
              Contenu de l'article <span className="text-red-500">*</span>
            </label>
            <textarea
              id="contenu"
              required
              value={formData.contenu}
              onChange={(e) => setFormData(prev => ({ ...prev, contenu: e.target.value }))}
              className="theme-input min-h-[200px] resize-y"
              placeholder="Écrivez le contenu de votre article ici..."
            />
            <p className="text-xs theme-text-faint mt-1">
              Minimum 50 caractères recommandés
            </p>
          </div>

          {/* Footer */}
          <div className="flex gap-3 justify-end pt-4 theme-divider border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2 theme-card theme-hover rounded-lg transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 text-white rounded-lg transition-all disabled:opacity-50 font-semibold"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {loading ? 'Enregistrement...' : (article ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { Lightbulb } from 'lucide-react'
import { useToast } from '@/lib/toast'
import ImageUploadButton from '@/components/admin/ImageUploadButton'
import { apiErrorMessage } from '@/lib/api-client'

interface AlbumFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  album?: {
    id_album: number
    titre: string
    slug: string
    annee_sortie: number
    description?: string | null
    couverture?: string | null
    id_artiste: number
  } | null
}

export default function AlbumFormModal({
  isOpen,
  onClose,
  onSuccess,
  album
}: AlbumFormModalProps) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [artistes, setArtistes] = useState<any[]>([])
  const [formData, setFormData] = useState({
    titre: '',
    slug: '',
    annee_sortie: new Date().getFullYear(),
    description: '',
    couverture: '',
    id_artiste: 0
  })

  useEffect(() => {
    if (isOpen) {
      fetchArtistes()
    }
  }, [isOpen])

  useEffect(() => {
    if (album) {
      setFormData({
        titre: album.titre,
        slug: album.slug || '',
        annee_sortie: album.annee_sortie,
        description: album.description || '',
        couverture: album.couverture || '',
        id_artiste: album.id_artiste
      })
    } else {
      setFormData({
        titre: '',
        slug: '',
        annee_sortie: new Date().getFullYear(),
        description: '',
        couverture: '',
        id_artiste: 0
      })
    }
  }, [album, isOpen])

  const slugify = (text: string) =>
    text.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/\s+/g, '-').replace(/-+/g, '-')

  const fetchArtistes = async () => {
    try {
      const response = await fetch('/api/artistes')
      if (response.ok) {
        const data = await response.json()
        setArtistes(data.data || [])
      }
    } catch (error) {
      console.error('Erreur chargement artistes:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.id_artiste === 0) {
      toast.error('Veuillez sélectionner un artiste')
      return
    }

    setLoading(true)

    try {
      const url = album 
        ? `/api/albums/${album.slug}`
        : '/api/albums'
      
      const method = album ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la sauvegarde')
      }

      toast.success(
        album 
          ? 'Album modifié avec succès' 
          : 'Album créé avec succès'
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
      <div className="theme-card shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="p-6 theme-divider border-b sticky top-0"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold theme-text">
              {album ? 'Modifier l\'album' : 'Nouvel album'}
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
              Titre de l'album <span className="text-red-500">*</span>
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
                  slug: album ? prev.slug : slugify(titre)
                }))
              }}
              className="theme-input"
              placeholder="Ex: Grâce Infinie"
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
              placeholder="ex: grace-infinie"
              pattern="^[a-z0-9-]+$"
              title="Lettres minuscules, chiffres et tirets uniquement"
            />
          </div>

          {/* Artiste */}
          <div>
            <label htmlFor="artiste" className="block text-sm font-medium theme-text mb-2">
              Artiste <span className="text-red-500">*</span>
            </label>
            <select
              id="artiste"
              required
              value={formData.id_artiste}
              onChange={(e) => setFormData(prev => ({ ...prev, id_artiste: parseInt(e.target.value) }))}
              className="theme-input"
            >
              <option value={0}>Sélectionner un artiste</option>
              {artistes.map(artiste => (
                <option key={artiste.id_artiste} value={artiste.id_artiste}>
                  {artiste.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Année de sortie */}
          <div>
            <label htmlFor="annee" className="block text-sm font-medium theme-text mb-2">
              Année de sortie <span className="text-red-500">*</span>
            </label>
            <input
              id="annee"
              type="number"
              required
              min={1900}
              max={new Date().getFullYear() + 1}
              value={formData.annee_sortie}
              onChange={(e) => setFormData(prev => ({ ...prev, annee_sortie: parseInt(e.target.value) }))}
              className="theme-input"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium theme-text mb-2">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="theme-input resize-none"
              placeholder="Décrivez l'album, son thème, son contexte..."
            />
          </div>

          {/* Couverture */}
          <div>
            <label htmlFor="couverture" className="block text-sm font-medium theme-text mb-2">
              Couverture (URL)
            </label>
            <div className="flex gap-2">
              <input
                id="couverture"
                type="url"
                value={formData.couverture}
                onChange={(e) => setFormData(prev => ({ ...prev, couverture: e.target.value }))}
                className="theme-input flex-1"
                placeholder="https://exemple.com/couverture.jpg"
              />
              <ImageUploadButton
                type="album"
                slug={formData.slug || 'temp'}
                onUploadSuccess={(url) => {
                  setFormData(prev => ({ ...prev, couverture: url }))
                  toast.success('Couverture uploadée avec succès')
                }}
                onUploadError={(error) => toast.error(error)}
              />
            </div>
            <p className="text-xs theme-text-faint mt-1">
              URL de la couverture ou cliquez sur l'icône pour uploader depuis votre ordinateur
            </p>
          </div>

          {/* Info */}
          <div className="p-4 rounded-lg"
               style={{ backgroundColor: 'rgba(13, 148, 136, 0.1)', border: '1px solid rgba(13, 148, 136, 0.2)' }}>
            <p className="text-sm theme-text-accent">
              <Lightbulb size={14} className="inline mr-1" /><span className="font-semibold">Astuce :</span> Après création, vous pourrez ajouter une couverture et des chansons à cet album.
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
              {loading ? 'Enregistrement...' : (album ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

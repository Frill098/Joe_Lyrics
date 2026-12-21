'use client'

import { useState, useEffect } from 'react'
import { Camera, Music2, Lightbulb, Headphones, Globe } from 'lucide-react'
import { useToast } from '@/lib/toast'
import ImageUploadButton from '@/components/admin/ImageUploadButton'
import { apiErrorMessage } from '@/lib/api-client'

interface ArtisteFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  artiste?: {
    id_artiste: number
    nom: string
    biographie?: string | null
    photo?: string | null
    slug: string
  } | null
}

export default function ArtisteFormModal({
  isOpen,
  onClose,
  onSuccess,
  artiste
}: ArtisteFormModalProps) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nom: '',
    bio: '',
    slug: '',
    photo: '',
    liens_sociaux: {
      youtube: '',
      facebook: '',
      instagram: '',
      twitter: '',
      spotify: '',
      deezer: '',
      website: ''
    }
  })

  useEffect(() => {
    if (artiste) {
      const artisteData = artiste as any
      setFormData({
        nom: artiste.nom,
        bio: artiste.biographie || '',
        slug: artiste.slug || '',
        photo: artiste.photo || '',
        liens_sociaux: {
          youtube: artisteData.liens_sociaux?.youtube || '',
          facebook: artisteData.liens_sociaux?.facebook || '',
          instagram: artisteData.liens_sociaux?.instagram || '',
          twitter: artisteData.liens_sociaux?.twitter || '',
          spotify: artisteData.liens_sociaux?.spotify || '',
          deezer: artisteData.liens_sociaux?.deezer || '',
          website: artisteData.liens_sociaux?.website || ''
        }
      })
    } else {
      setFormData({ 
        nom: '', 
        bio: '', 
        slug: '', 
        photo: '',
        liens_sociaux: {
          youtube: '',
          facebook: '',
          instagram: '',
          twitter: '',
          spotify: '',
          deezer: '',
          website: ''
        }
      })
    }
  }, [artiste, isOpen])

  const slugify = (text: string) =>
    text.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/\s+/g, '-').replace(/-+/g, '-')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = artiste 
        ? `/api/artistes/${artiste.slug}`
        : '/api/artistes'
      
      const method = artiste ? 'PUT' : 'POST'

      // Nettoyer les liens sociaux (ne garder que ceux qui sont remplis)
      const liens_sociaux: any = {}
      Object.entries(formData.liens_sociaux).forEach(([key, value]) => {
        if (value && value.trim()) {
          liens_sociaux[key] = value.trim()
        }
      })

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          liens_sociaux: Object.keys(liens_sociaux).length > 0 ? liens_sociaux : null
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la sauvegarde')
      }

      toast.success(
        artiste 
          ? 'Artiste modifié avec succès' 
          : 'Artiste créé avec succès'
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
        <div className="p-4 sm:p-6 theme-divider border-b sticky top-0"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold theme-text">
              {artiste ? 'Modifier l\'artiste' : 'Nouvel artiste'}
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
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Nom */}
          <div>
            <label htmlFor="nom" className="block text-sm font-medium theme-text mb-2">
              Nom de l'artiste <span className="text-red-500">*</span>
            </label>
            <input
              id="nom"
              type="text"
              required
              value={formData.nom}
              onChange={(e) => {
                const nom = e.target.value
                setFormData(prev => ({
                  ...prev,
                  nom,
                  slug: artiste ? prev.slug : slugify(nom)
                }))
              }}
              className="theme-input"
              placeholder="Ex: Géraldine"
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
              placeholder="ex: geraldine"
              pattern="^[a-z0-9-]+$"
              title="Lettres minuscules, chiffres et tirets uniquement"
            />
            <p className="text-xs theme-text-faint mt-1">
              Utilisé dans l'URL : /artistes/{formData.slug || 'slug'}
            </p>
          </div>

          {/* Photo URL */}
          <div>
            <label htmlFor="photo" className="block text-sm font-medium theme-text mb-2">
              Photo (URL)
            </label>
            <div className="flex gap-2">
              <input
                id="photo"
                type="url"
                value={formData.photo}
                onChange={(e) => setFormData(prev => ({ ...prev, photo: e.target.value }))}
                className="theme-input flex-1"
                placeholder="https://exemple.com/photo.jpg"
              />
              <ImageUploadButton
                type="artiste"
                slug={formData.slug || 'temp'}
                onUploadSuccess={(url) => {
                  setFormData(prev => ({ ...prev, photo: url }))
                  toast.success('Photo uploadée avec succès')
                }}
                onUploadError={(error) => toast.error(error)}
              />
            </div>
            <p className="text-xs theme-text-faint mt-1">
              URL de la photo ou cliquez sur l'icône pour uploader depuis votre ordinateur
            </p>
          </div>

          {/* Biographie */}
          <div>
            <label htmlFor="bio" className="block text-sm font-medium theme-text mb-2">
              Biographie
            </label>
            <textarea
              id="bio"
              rows={6}
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              className="theme-input resize-none"
              placeholder="Décrivez l'artiste, son parcours, son style musical..."
            />
            <p className="text-xs theme-text-faint mt-1">
              Mentionnez les genres musicaux, l'origine (Bénin, etc.) pour un meilleur référencement
            </p>
          </div>

          {/* Liens Sociaux */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold theme-text flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Liens sociaux
            </h3>
            <p className="text-sm theme-text-muted">
              Ajoutez les liens vers les réseaux sociaux et plateformes de streaming de l'artiste (optionnel)
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* YouTube */}
              <div>
                <label htmlFor="youtube" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <span className="text-red-600">▶</span> YouTube
                </label>
                <input
                  id="youtube"
                  type="url"
                  value={formData.liens_sociaux.youtube}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, youtube: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="https://youtube.com/@artiste"
                />
              </div>

              {/* Facebook */}
              <div>
                <label htmlFor="facebook" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <span className="text-blue-600">f</span> Facebook
                </label>
                <input
                  id="facebook"
                  type="text"
                  value={formData.liens_sociaux.facebook}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, facebook: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="https://facebook.com/artiste"
                />
              </div>

              {/* Instagram */}
              <div>
                <label htmlFor="instagram" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <Camera size={14} className="text-pink-600 inline mr-1" />Instagram
                </label>
                <input
                  id="instagram"
                  type="text"
                  value={formData.liens_sociaux.instagram}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, instagram: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="@artiste ou https://instagram.com/artiste"
                />
              </div>

              {/* Twitter/X */}
              <div>
                <label htmlFor="twitter" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <span>𝕏</span> Twitter/X
                </label>
                <input
                  id="twitter"
                  type="text"
                  value={formData.liens_sociaux.twitter}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, twitter: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="@artiste ou https://twitter.com/artiste"
                />
              </div>

              {/* Spotify */}
              <div>
                <label htmlFor="spotify" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <Music2 size={14} className="text-green-600 inline mr-1" />Spotify
                </label>
                <input
                  id="spotify"
                  type="text"
                  value={formData.liens_sociaux.spotify}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, spotify: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="https://open.spotify.com/artist/..."
                />
              </div>

              {/* Deezer */}
              <div>
                <label htmlFor="deezer" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <Headphones size={14} className="text-orange-600 inline mr-1" />Deezer
                </label>
                <input
                  id="deezer"
                  type="text"
                  value={formData.liens_sociaux.deezer}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, deezer: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="https://www.deezer.com/artist/..."
                />
              </div>

              {/* Site Web */}
              <div className="md:col-span-2">
                <label htmlFor="website" className="block text-sm font-medium theme-text mb-2 flex items-center gap-2">
                  <Globe size={14} className="inline mr-1" />Site web
                </label>
                <input
                  id="website"
                  type="url"
                  value={formData.liens_sociaux.website}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    liens_sociaux: { ...prev.liens_sociaux, website: e.target.value }
                  }))}
                  className="theme-input"
                  placeholder="https://www.artiste.com"
                />
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="p-4 rounded-lg"
               style={{ backgroundColor: 'rgba(13, 148, 136, 0.1)', border: '1px solid rgba(13, 148, 136, 0.2)' }}>
            <p className="text-sm theme-text-accent">
              <Lightbulb size={14} className="inline mr-1" /><span className="font-semibold">Astuce :</span> Le slug est généré automatiquement depuis le nom, mais vous pouvez le personnaliser.
            </p>
          </div>

          {/* Footer */}
          <div className="flex gap-2 sm:gap-3 justify-end pt-4 theme-divider border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 sm:px-6 py-2 theme-card theme-hover rounded-lg text-sm sm:text-base transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 sm:px-6 py-2 text-white rounded-lg text-sm sm:text-base transition-all disabled:opacity-50 font-semibold"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {loading ? 'Enregistrement...' : (artiste ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

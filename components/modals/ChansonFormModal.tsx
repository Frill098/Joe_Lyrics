'use client'

import { useState, useEffect } from 'react'
import { Lightbulb } from 'lucide-react'
import { useToast } from '@/lib/toast'
import ImageUploadButton from '@/components/admin/ImageUploadButton'
import { apiErrorMessage } from '@/lib/api-client'
import { MOMENTS } from '@/lib/moments'
import type { Moment } from '@prisma/client'
import { MAX_PAGE_SIZE } from '@/lib/validations'

interface ChansonFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  chanson?: {
    id_chanson: number
    titre: string
    slug: string
    image_url?: string | null
    youtube_url?: string | null
    est_single: boolean
    id_artiste: number
    id_album?: number | null
    moments?: Moment[]
  } | null
}

export default function ChansonFormModal({
  isOpen,
  onClose,
  onSuccess,
  chanson
}: ChansonFormModalProps) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [artistes, setArtistes] = useState<any[]>([])
  const [albums, setAlbums] = useState<any[]>([])
  const [filteredAlbums, setFilteredAlbums] = useState<any[]>([])
  const [formData, setFormData] = useState({
    titre: '',
    slug: '',
    image_url: '',
    youtube_url: '',
    est_single: false,
    id_artiste: 0,
    id_album: 0,
    moments: [] as Moment[]
  })

  const toggleMoment = (moment: Moment) =>
    setFormData(prev => ({
      ...prev,
      moments: prev.moments.includes(moment) ? prev.moments.filter(m => m !== moment) : [...prev.moments, moment]
    }))

  useEffect(() => {
    if (isOpen) {
      fetchData()
    }
  }, [isOpen])

  useEffect(() => {
    if (chanson) {
      setFormData({
        titre: chanson.titre,
        slug: chanson.slug || '',
        image_url: chanson.image_url || '',
        youtube_url: chanson.youtube_url || '',
        est_single: chanson.est_single,
        id_artiste: chanson.id_artiste,
        id_album: chanson.id_album || 0,
        moments: chanson.moments ?? []
      })
    } else {
      setFormData({
        titre: '',
        slug: '',
        image_url: '',
        youtube_url: '',
        est_single: false,
        id_artiste: 0,
        id_album: 0,
        moments: []
      })
    }
  }, [chanson, isOpen])

  useEffect(() => {
    if (formData.id_artiste > 0) {
      const artisteAlbums = albums.filter(a => a.id_artiste === formData.id_artiste)
      setFilteredAlbums(artisteAlbums)
    } else {
      setFilteredAlbums([])
    }
  }, [formData.id_artiste, albums])

  const slugify = (text: string) =>
    text.toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim().replace(/\s+/g, '-').replace(/-+/g, '-')

  const fetchData = async () => {
    try {
      // Listes déroulantes : il faut tout le catalogue, pas une page
      const [artistesRes, albumsRes] = await Promise.all([
        fetch(`/api/artistes?limit=${MAX_PAGE_SIZE}`),
        fetch(`/api/albums?limit=${MAX_PAGE_SIZE}`)
      ])

      if (artistesRes.ok) {
        const data = await artistesRes.json()
        setArtistes(data.data?.artistes ?? [])
      }

      if (albumsRes.ok) {
        const data = await albumsRes.json()
        setAlbums(data.data?.albums ?? [])
      }
    } catch (error) {
      console.error('Erreur chargement données:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // BUG-23 : `required` du navigateur laisse passer un titre fait uniquement d'espaces.
    // Vérifié ici pour un message immédiat (le schéma Zod le refuse aussi côté serveur).
    if (!formData.titre.trim()) {
      toast.error('Le titre est requis')
      return
    }

    if (!formData.slug.trim()) {
      toast.error('Le slug est requis')
      return
    }

    if (formData.id_artiste === 0) {
      toast.error('Veuillez sélectionner un artiste')
      return
    }

    setLoading(true)

    try {
      const payload = {
        ...formData,
        id_album: formData.id_album === 0 ? null : formData.id_album,
        image_url: formData.image_url || null,
        youtube_url: formData.youtube_url || null
      }

      const url = chanson 
        ? `/api/chansons/${chanson.slug}`
        : '/api/chansons'
      
      const method = chanson ? 'PUT' : 'POST'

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
        chanson 
          ? 'Chanson modifiée avec succès' 
          : 'Chanson créée avec succès'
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
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim bg-opacity-50 animate-fade-in">
      <div className="theme-card shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="p-6 theme-divider border-b sticky top-0"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold theme-text">
              {chanson ? 'Modifier la chanson' : 'Nouvelle chanson'}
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
              Titre de la chanson <span className="text-danger">*</span>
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
                  slug: chanson ? prev.slug : slugify(titre)
                }))
              }}
              className="theme-input"
              placeholder="Ex: Alléluia"
            />
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="slug" className="block text-sm font-medium theme-text mb-2">
              Slug (URL) <span className="text-danger">*</span>
            </label>
            <input
              id="slug"
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              className="theme-input font-mono text-sm"
              placeholder="ex: alleluia"
              pattern="^[a-z0-9-]+$"
              title="Lettres minuscules, chiffres et tirets uniquement"
            />
          </div>

          {/* Artiste */}
          <div>
            <label htmlFor="artiste" className="block text-sm font-medium theme-text mb-2">
              Artiste <span className="text-danger">*</span>
            </label>
            <select
              id="artiste"
              required
              value={formData.id_artiste}
              onChange={(e) => setFormData(prev => ({ ...prev, id_artiste: parseInt(e.target.value), id_album: 0 }))}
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

          {/* Moments où le chant est chanté (collections de l'accueil) */}
          <fieldset>
            <legend className="block text-sm font-medium theme-text mb-2">Moments</legend>
            <div className="flex flex-wrap gap-2">
              {MOMENTS.map(({ value, label }) => (
                <label key={value} className="chip cursor-pointer has-[:checked]:bg-accent has-[:checked]:border-accent has-[:checked]:text-accent-contrast">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={formData.moments.includes(value)}
                    onChange={() => toggleMoment(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Type: Single ou Album */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.est_single}
                onChange={(e) => setFormData(prev => ({ ...prev, est_single: e.target.checked, id_album: e.target.checked ? 0 : prev.id_album }))}
                className="w-4 h-4 rounded focus:ring-[var(--primary)]"
                style={{ 
                  accentColor: 'var(--primary-text)',
                  borderColor: 'var(--border-strong)'
                }}
              />
              <span className="text-sm font-medium theme-text">
                C'est un single (pas d'album)
              </span>
            </label>
          </div>

          {/* Album (si pas single) */}
          {!formData.est_single && (
            <div>
              <label htmlFor="album" className="block text-sm font-medium theme-text mb-2">
                Album
              </label>
              <select
                id="album"
                value={formData.id_album}
                onChange={(e) => setFormData(prev => ({ ...prev, id_album: parseInt(e.target.value) }))}
                className="theme-input"
                disabled={formData.id_artiste === 0}
              >
                <option value={0}>Aucun album (optionnel)</option>
                {filteredAlbums.map(album => (
                  <option key={album.id_album} value={album.id_album}>
                    {album.titre} ({album.annee_sortie})
                  </option>
                ))}
              </select>
              {formData.id_artiste === 0 && (
                <p className="text-xs theme-text-faint mt-1">
                  Sélectionnez d'abord un artiste
                </p>
              )}
            </div>
          )}

          {/* Image de la chanson */}
          <div>
            <label htmlFor="image_url" className="block text-sm font-medium theme-text mb-2">
              Image de la chanson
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
                type="chanson"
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

          {/* URL YouTube */}
          <div>
            <label htmlFor="youtube" className="block text-sm font-medium theme-text mb-2">
              URL YouTube
            </label>
            <input
              id="youtube"
              type="url"
              value={formData.youtube_url}
              onChange={(e) => setFormData(prev => ({ ...prev, youtube_url: e.target.value }))}
              className="theme-input"
              placeholder="https://www.youtube.com/watch?v=..."
            />
            <p className="text-xs theme-text-faint mt-1">
              Lien vers la vidéo YouTube de la chanson
            </p>
          </div>

          {/* Info */}
          <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
            <p className="text-sm theme-text-accent">
              <Lightbulb size={14} className="inline mr-1" /><span className="font-semibold">Astuce :</span> Après création, vous pourrez ajouter les paroles synchronisées via l'onglet Lyrics.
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
              className="bg-accent px-6 py-2 text-accent-contrast rounded-lg transition-all disabled:opacity-50 font-semibold"
            >
              {loading ? 'Enregistrement...' : (chanson ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

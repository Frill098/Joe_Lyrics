'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'

interface ChansonFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  chanson?: {
    id_chanson: number
    titre: string
    slug: string
    duree?: string | null
    youtube_url?: string | null
    est_single: boolean
    id_artiste: number
    id_album?: number | null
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
    duree: '',
    youtube_url: '',
    est_single: false,
    id_artiste: 0,
    id_album: 0
  })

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
        duree: chanson.duree || '',
        youtube_url: chanson.youtube_url || '',
        est_single: chanson.est_single,
        id_artiste: chanson.id_artiste,
        id_album: chanson.id_album || 0
      })
    } else {
      setFormData({
        titre: '',
        slug: '',
        duree: '',
        youtube_url: '',
        est_single: false,
        id_artiste: 0,
        id_album: 0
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
      const [artistesRes, albumsRes] = await Promise.all([
        fetch('/api/artistes'),
        fetch('/api/albums')
      ])

      if (artistesRes.ok) {
        const data = await artistesRes.json()
        setArtistes(data.data || [])
      }

      if (albumsRes.ok) {
        const data = await albumsRes.json()
        setAlbums(data.data || [])
      }
    } catch (error) {
      console.error('Erreur chargement données:', error)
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
      const payload = {
        ...formData,
        id_album: formData.id_album === 0 ? null : formData.id_album,
        duree: formData.duree || null,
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
        throw new Error(data.message || 'Erreur lors de la sauvegarde')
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
      <div className="bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in border border-gray-700">
        {/* Header */}
        <div className="p-6 border-b border-gray-700 sticky top-0 bg-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              {chanson ? 'Modifier la chanson' : 'Nouvelle chanson'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-200 transition-colors"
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
            <label htmlFor="titre" className="block text-sm font-medium text-gray-300 mb-2">
              Titre de la chanson <span className="text-red-500">*</span>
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
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Ex: Alléluia"
            />
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-gray-300 mb-2">
              Slug (URL) <span className="text-red-500">*</span>
            </label>
            <input
              id="slug"
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent font-mono text-sm"
              placeholder="ex: alleluia"
              pattern="^[a-z0-9-]+$"
              title="Lettres minuscules, chiffres et tirets uniquement"
            />
          </div>

          {/* Artiste */}
          <div>
            <label htmlFor="artiste" className="block text-sm font-medium text-gray-300 mb-2">
              Artiste <span className="text-red-500">*</span>
            </label>
            <select
              id="artiste"
              required
              value={formData.id_artiste}
              onChange={(e) => setFormData(prev => ({ ...prev, id_artiste: parseInt(e.target.value), id_album: 0 }))}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            >
              <option value={0}>Sélectionner un artiste</option>
              {artistes.map(artiste => (
                <option key={artiste.id_artiste} value={artiste.id_artiste}>
                  {artiste.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Type: Single ou Album */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.est_single}
                onChange={(e) => setFormData(prev => ({ ...prev, est_single: e.target.checked, id_album: e.target.checked ? 0 : prev.id_album }))}
                className="w-4 h-4 text-teal-500 border-gray-600 rounded focus:ring-teal-500 bg-gray-800"
              />
              <span className="text-sm font-medium text-gray-300">
                C'est un single (pas d'album)
              </span>
            </label>
          </div>

          {/* Album (si pas single) */}
          {!formData.est_single && (
            <div>
              <label htmlFor="album" className="block text-sm font-medium text-gray-300 mb-2">
                Album
              </label>
              <select
                id="album"
                value={formData.id_album}
                onChange={(e) => setFormData(prev => ({ ...prev, id_album: parseInt(e.target.value) }))}
                className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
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
                <p className="text-xs text-gray-400 mt-1">
                  Sélectionnez d'abord un artiste
                </p>
              )}
            </div>
          )}

          {/* Durée */}
          <div>
            <label htmlFor="duree" className="block text-sm font-medium text-gray-300 mb-2">
              Durée
            </label>
            <input
              id="duree"
              type="text"
              value={formData.duree}
              onChange={(e) => setFormData(prev => ({ ...prev, duree: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Ex: 3:45 ou 03:45:00"
            />
            <p className="text-xs text-gray-400 mt-1">
              Format: MM:SS ou HH:MM:SS
            </p>
          </div>

          {/* URL YouTube */}
          <div>
            <label htmlFor="youtube" className="block text-sm font-medium text-gray-300 mb-2">
              URL YouTube
            </label>
            <input
              id="youtube"
              type="url"
              value={formData.youtube_url}
              onChange={(e) => setFormData(prev => ({ ...prev, youtube_url: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="https://www.youtube.com/watch?v=..."
            />
            <p className="text-xs text-gray-400 mt-1">
              Lien vers la vidéo YouTube de la chanson
            </p>
          </div>

          {/* Info */}
          <div className="p-4 bg-teal-500/10 rounded-lg border border-teal-500/20">
            <p className="text-sm text-teal-300">
              💡 <span className="font-semibold">Astuce :</span> Après création, vous pourrez ajouter les paroles synchronisées via l'onglet Lyrics.
            </p>
          </div>

          {/* Footer */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700/50 transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors disabled:opacity-50 font-semibold"
            >
              {loading ? 'Enregistrement...' : (chanson ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

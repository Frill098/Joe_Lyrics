'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'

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
    photo: ''
  })

  useEffect(() => {
    if (artiste) {
      setFormData({
        nom: artiste.nom,
        bio: artiste.biographie || '',
        slug: artiste.slug || '',
        photo: artiste.photo || ''
      })
    } else {
      setFormData({ nom: '', bio: '', slug: '', photo: '' })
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

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Erreur lors de la sauvegarde')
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
      <div className="bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in border border-gray-700">
        {/* Header */}
        <div className="p-6 border-b border-gray-700 sticky top-0 bg-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              {artiste ? 'Modifier l\'artiste' : 'Nouvel artiste'}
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
          {/* Nom */}
          <div>
            <label htmlFor="nom" className="block text-sm font-medium text-gray-300 mb-2">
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
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Ex: Géraldine"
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
              placeholder="ex: geraldine"
              pattern="^[a-z0-9-]+$"
              title="Lettres minuscules, chiffres et tirets uniquement"
            />
            <p className="text-xs text-gray-400 mt-1">
              Utilisé dans l'URL : /artistes/{formData.slug || 'slug'}
            </p>
          </div>

          {/* Photo URL */}
          <div>
            <label htmlFor="photo" className="block text-sm font-medium text-gray-300 mb-2">
              Photo (URL)
            </label>
            <input
              id="photo"
              type="url"
              value={formData.photo}
              onChange={(e) => setFormData(prev => ({ ...prev, photo: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="https://exemple.com/photo.jpg"
            />
          </div>

          {/* Biographie */}
          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-gray-300 mb-2">
              Biographie
            </label>
            <textarea
              id="bio"
              rows={6}
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-600 bg-gray-800 text-white rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Décrivez l'artiste, son parcours, son style musical..."
            />
            <p className="text-xs text-gray-400 mt-1">
              Mentionnez les genres musicaux, l'origine (Bénin, etc.) pour un meilleur référencement
            </p>
          </div>

          {/* Info */}
          <div className="p-4 bg-teal-500/10 rounded-lg border border-teal-500/20">
            <p className="text-sm text-teal-300">
              💡 <span className="font-semibold">Astuce :</span> Le slug est généré automatiquement depuis le nom, mais vous pouvez le personnaliser.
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
              {loading ? 'Enregistrement...' : (artiste ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

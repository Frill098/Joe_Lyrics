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
    biographie: ''
  })

  useEffect(() => {
    if (artiste) {
      setFormData({
        nom: artiste.nom,
        biographie: artiste.biographie || ''
      })
    } else {
      setFormData({ nom: '', biographie: '' })
    }
  }, [artiste, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = artiste 
        ? `/api/artistes/${artiste.id_artiste}`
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
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="p-6 border-b sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {artiste ? 'Modifier l\'artiste' : 'Nouvel artiste'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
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
            <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
              Nom de l'artiste <span className="text-red-500">*</span>
            </label>
            <input
              id="nom"
              type="text"
              required
              value={formData.nom}
              onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Géraldine"
            />
          </div>

          {/* Biographie */}
          <div>
            <label htmlFor="biographie" className="block text-sm font-medium text-gray-700 mb-2">
              Biographie
            </label>
            <textarea
              id="biographie"
              rows={6}
              value={formData.biographie}
              onChange={(e) => setFormData(prev => ({ ...prev, biographie: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Décrivez l'artiste, son parcours, son style musical..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Mentionnez les genres musicaux, l'origine (Bénin, etc.) pour un meilleur référencement
            </p>
          </div>

          {/* Info */}
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <span className="font-semibold">Astuce :</span> Après création, vous pourrez ajouter une photo via l'onglet de gestion des images.
            </p>
          </div>

          {/* Footer */}
          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : (artiste ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

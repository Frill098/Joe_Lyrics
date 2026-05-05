'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { Globe, Lock } from 'lucide-react'

interface PlaylistFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  playlist?: {
    id_playlist: number
    nom: string
    description?: string | null
    est_publique: boolean
  } | null
}

export default function PlaylistFormModal({
  isOpen,
  onClose,
  onSuccess,
  playlist
}: PlaylistFormModalProps) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    est_publique: false
  })

  useEffect(() => {
    if (playlist) {
      setFormData({
        nom: playlist.nom,
        description: playlist.description || '',
        est_publique: playlist.est_publique
      })
    } else {
      setFormData({ nom: '', description: '', est_publique: false })
    }
  }, [playlist, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = playlist 
        ? `/api/playlists/${playlist.id_playlist}`
        : '/api/playlists'
      
      const method = playlist ? 'PATCH' : 'POST'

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
        playlist 
          ? 'Playlist modifiée avec succès' 
          : 'Playlist créée avec succès'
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
      <div className="theme-card shadow-2xl max-w-lg w-full animate-scale-in">
        {/* Header */}
        <div className="p-6 theme-divider border-b sticky top-0"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold theme-text">
              {playlist ? 'Modifier la playlist' : 'Nouvelle playlist'}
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
          {/* Nom */}
          <div>
            <label htmlFor="nom" className="block text-sm font-medium theme-text mb-2">
              Nom de la playlist <span className="text-red-500">*</span>
            </label>
            <input
              id="nom"
              type="text"
              required
              maxLength={100}
              value={formData.nom}
              onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
              className="theme-input"
              placeholder="Ex: Mes louanges préférées"
            />
            <p className="text-xs theme-text-faint mt-1">
              Maximum 100 caractères
            </p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium theme-text mb-2">
              Description (optionnel)
            </label>
            <textarea
              id="description"
              rows={3}
              maxLength={500}
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="theme-input resize-none"
              placeholder="Décrivez votre playlist..."
            />
            <p className="text-xs theme-text-faint mt-1">
              Maximum 500 caractères
            </p>
          </div>

          {/* Visibilité */}
          <div>
            <label className="block text-sm font-medium theme-text mb-3">
              Visibilité
            </label>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, est_publique: false }))}
                className={`
                  w-full flex items-center gap-3 p-4 rounded-lg border-2 transition-all
                  ${!formData.est_publique
                    ? 'border-teal-500 bg-teal-500 bg-opacity-10'
                    : 'theme-card theme-divider theme-hover'
                  }
                `}
              >
                <Lock size={20} className={!formData.est_publique ? 'text-teal-500' : 'theme-text-muted'} />
                <div className="text-left flex-1">
                  <div className={`font-semibold ${!formData.est_publique ? 'theme-text-accent' : 'theme-text'}`}>
                    Privée
                  </div>
                  <div className="text-sm theme-text-muted">
                    Seulement vous pouvez voir cette playlist
                  </div>
                </div>
                {!formData.est_publique && (
                  <div className="w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, est_publique: true }))}
                className={`
                  w-full flex items-center gap-3 p-4 rounded-lg border-2 transition-all
                  ${formData.est_publique
                    ? 'border-teal-500 bg-teal-500 bg-opacity-10'
                    : 'theme-card theme-divider theme-hover'
                  }
                `}
              >
                <Globe size={20} className={formData.est_publique ? 'text-teal-500' : 'theme-text-muted'} />
                <div className="text-left flex-1">
                  <div className={`font-semibold ${formData.est_publique ? 'theme-text-accent' : 'theme-text'}`}>
                    Publique
                  </div>
                  <div className="text-sm theme-text-muted">
                    Tout le monde peut voir cette playlist
                  </div>
                </div>
                {formData.est_publique && (
                  <div className="w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
            </div>
            <p className="text-xs theme-text-muted mt-2">
              ℹ️ Note : Les playlists publiques seront disponibles dans une future mise à jour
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
              {loading ? 'Enregistrement...' : (playlist ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

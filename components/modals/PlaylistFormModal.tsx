'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { apiErrorMessage } from '@/lib/api-client'

interface PlaylistFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  playlist?: {
    id_playlist: number
    nom: string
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
  const [nom, setNom] = useState('')

  useEffect(() => {
    if (playlist) {
      setNom(playlist.nom)
    } else {
      setNom('')
    }
  }, [playlist, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!nom.trim()) {
      toast.error('Le nom de la playlist est requis')
      return
    }

    setLoading(true)

    try {
      const url = playlist 
        ? `/api/playlists/${playlist.id_playlist}`
        : '/api/playlists'
      
      const method = playlist ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          nom: nom.trim(),
          est_publique: false // Toujours privé
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la sauvegarde')
      }

      toast.success(
        playlist 
          ? 'Playlist modifiée avec succès' 
          : 'Playlist créée avec succès'
      )
      onSuccess()
      onClose()
      setNom('')
    } catch (error: any) {
      toast.error(error.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black bg-opacity-50 animate-fade-in">
      <div className="theme-card shadow-2xl max-w-md w-full animate-scale-in rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-6 theme-divider border-b"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold theme-text">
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
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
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
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="theme-input"
              placeholder="Ex: Mes louanges préférées"
              autoFocus
            />
            <p className="text-xs theme-text-faint mt-1">
              Maximum 100 caractères
            </p>
          </div>

          {/* Footer */}
          <div className="flex gap-2 sm:gap-3 justify-end pt-4 theme-divider border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 sm:px-6 py-2.5 theme-card theme-hover rounded-lg text-sm sm:text-base transition-colors disabled:opacity-50 font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !nom.trim()}
              className="px-4 sm:px-6 py-2.5 text-white rounded-lg text-sm sm:text-base transition-all disabled:opacity-50 font-semibold"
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

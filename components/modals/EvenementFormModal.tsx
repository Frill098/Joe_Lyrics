'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import ImageUploadButton from '@/components/admin/ImageUploadButton'
import { apiErrorMessage } from '@/lib/api-client'
import { MAX_PAGE_SIZE } from '@/lib/validations'

interface EvenementFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  evenement?: {
    id_evenement: number
    titre: string
    description?: string | null
    date_evenement: string
    lieu: string
    affiche?: string | null
    artistes: Array<{
      id_artiste: number
    }>
  } | null
}

export default function EvenementFormModal({
  isOpen,
  onClose,
  onSuccess,
  evenement
}: EvenementFormModalProps) {
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [artistes, setArtistes] = useState<any[]>([])
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    date_evenement: '',
    lieu: '',
    affiche: '',
    artiste_ids: [] as number[]
  })

  useEffect(() => {
    if (isOpen) {
      fetchArtistes()
    }
  }, [isOpen])

  useEffect(() => {
    if (evenement) {
      // Format date for datetime-local input
      const dateStr = new Date(evenement.date_evenement).toISOString().slice(0, 16)
      setFormData({
        titre: evenement.titre,
        description: evenement.description || '',
        date_evenement: dateStr,
        lieu: evenement.lieu,
        affiche: evenement.affiche || '',
        artiste_ids: evenement.artistes.map(a => a.id_artiste)
      })
    } else {
      setFormData({
        titre: '',
        description: '',
        date_evenement: '',
        lieu: '',
        affiche: '',
        artiste_ids: []
      })
    }
  }, [evenement, isOpen])

  const fetchArtistes = async () => {
    try {
      const response = await fetch(`/api/artistes?limit=${MAX_PAGE_SIZE}`)
      if (response.ok) {
        const data = await response.json()
        setArtistes(data.data?.artistes ?? [])
      }
    } catch (error) {
      console.error('Erreur chargement artistes:', error)
    }
  }

  const handleArtisteToggle = (artisteId: number) => {
    setFormData(prev => ({
      ...prev,
      artiste_ids: prev.artiste_ids.includes(artisteId)
        ? prev.artiste_ids.filter(id => id !== artisteId)
        : [...prev.artiste_ids, artisteId]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.artiste_ids.length === 0) {
      toast.error('Veuillez sélectionner au moins un artiste')
      return
    }

    setLoading(true)

    try {
      const payload = {
        ...formData,
        affiche: formData.affiche || null,
        description: formData.description || null
      }

      const url = evenement 
        ? `/api/evenements/${evenement.id_evenement}`
        : '/api/evenements'
      
      const method = evenement ? 'PUT' : 'POST'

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
        evenement 
          ? 'Événement modifié avec succès' 
          : 'Événement créé avec succès'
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
      <div className="theme-card shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        {/* Header */}
        <div className="p-6 theme-divider border-b sticky top-0"
             style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold theme-text">
              {evenement ? 'Modifier l\'événement' : 'Nouvel événement'}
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
              Titre de l'événement <span className="text-danger">*</span>
            </label>
            <input
              id="titre"
              type="text"
              required
              value={formData.titre}
              onChange={(e) => setFormData(prev => ({ ...prev, titre: e.target.value }))}
              className="theme-input"
              placeholder="Ex: Concert de Noël 2026"
            />
          </div>

          {/* Date et heure */}
          <div>
            <label htmlFor="date_evenement" className="block text-sm font-medium theme-text mb-2">
              Date et heure <span className="text-danger">*</span>
            </label>
            <input
              id="date_evenement"
              type="datetime-local"
              required
              value={formData.date_evenement}
              onChange={(e) => setFormData(prev => ({ ...prev, date_evenement: e.target.value }))}
              className="theme-input"
            />
          </div>

          {/* Lieu */}
          <div>
            <label htmlFor="lieu" className="block text-sm font-medium theme-text mb-2">
              Lieu <span className="text-danger">*</span>
            </label>
            <input
              id="lieu"
              type="text"
              required
              value={formData.lieu}
              onChange={(e) => setFormData(prev => ({ ...prev, lieu: e.target.value }))}
              className="theme-input"
              placeholder="Ex: Palais des Congrès, Paris"
            />
          </div>

          {/* Affiche de l'événement */}
          <div>
            <label htmlFor="affiche" className="block text-sm font-medium theme-text mb-2">
              Affiche de l'événement
            </label>
            <div className="flex gap-2">
              <input
                id="affiche"
                type="url"
                value={formData.affiche}
                onChange={(e) => setFormData(prev => ({ ...prev, affiche: e.target.value }))}
                className="theme-input flex-1"
                placeholder="https://exemple.com/affiche.jpg"
              />
              <ImageUploadButton
                type="event"
                slug={formData.titre ? formData.titre.toLowerCase().replace(/\s+/g, '-') : 'temp'}
                onUploadSuccess={(url) => {
                  setFormData(prev => ({ ...prev, affiche: url }))
                  toast.success('Affiche uploadée avec succès')
                }}
                onUploadError={(error) => toast.error(error)}
              />
            </div>
            <p className="text-xs theme-text-faint mt-1">
              URL de l'affiche ou cliquez sur l'icône pour uploader depuis votre ordinateur
            </p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium theme-text mb-2">
              Description
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="theme-input min-h-[120px] resize-y"
              placeholder="Description de l'événement (optionnel)"
            />
          </div>

          {/* Artistes */}
          <div>
            <label className="block text-sm font-medium theme-text mb-2">
              Artistes participants <span className="text-danger">*</span>
            </label>
            <div className="theme-card p-4 max-h-[200px] overflow-y-auto space-y-2">
              {artistes.length === 0 ? (
                <p className="text-sm theme-text-muted text-center py-4">
                  Aucun artiste disponible
                </p>
              ) : (
                artistes.map(artiste => (
                  <label
                    key={artiste.id_artiste}
                    className="flex items-center gap-3 p-2 rounded-lg theme-hover cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.artiste_ids.includes(artiste.id_artiste)}
                      onChange={() => handleArtisteToggle(artiste.id_artiste)}
                      className="w-4 h-4 rounded focus:ring-[var(--primary)]"
                      style={{ 
                        accentColor: 'var(--primary-text)',
                        borderColor: 'var(--border-strong)'
                      }}
                    />
                    <div className="flex items-center gap-3 flex-1">
                      {artiste.photo && (
                        <img
                          src={artiste.photo}
                          alt={artiste.nom}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <span className="text-sm theme-text">{artiste.nom}</span>
                    </div>
                  </label>
                ))
              )}
            </div>
            <p className="text-xs theme-text-faint mt-1">
              Sélectionnez au moins un artiste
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
              {loading ? 'Enregistrement...' : (evenement ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

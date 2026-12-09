'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/lib/toast'
import { Music2, Mic2 } from 'lucide-react'

interface FavoriteModalProps {
  isOpen: boolean
  onClose: () => void
  type: 'chanson' | 'artiste'
  itemId: number
  itemName: string
  isFavorite: boolean
  onToggle: () => void
}

export default function FavoriteModal({
  isOpen,
  onClose,
  type,
  itemId,
  itemName,
  isFavorite,
  onToggle
}: FavoriteModalProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleToggleFavorite = async () => {
    if (!session) {
      toast.warning('Vous devez être connecté')
      router.push('/auth/login')
      return
    }

    setLoading(true)

    try {
      if (isFavorite) {
        const response = await fetch('/api/favoris', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type_favori: type, id_element: itemId })
        })
        if (!response.ok) throw new Error('Erreur lors du retrait des favoris')
        toast.success(`${itemName} retiré des favoris`)
      } else {
        const response = await fetch('/api/favoris', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type_favori: type, id_element: itemId })
        })
        if (response.status === 409) {
          // Déjà en favori — idempotent
          toast.info(`${itemName} est déjà dans vos favoris`)
          onToggle()
          onClose()
          return
        }
        if (!response.ok) throw new Error("Erreur lors de l'ajout aux favoris")
        toast.success(`${itemName} ajouté aux favoris`)
      }

      onToggle()
      onClose()
    } catch (error: any) {
      toast.error(error.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim/70 lg:backdrop-blur-sm">
      <div className="theme-card shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 border theme-divider rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold theme-text">
            {isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          </h2>
          <button
            onClick={onClose}
            className="theme-text-muted hover:theme-text transition-colors"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="mb-4 sm:mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-accent w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center">
              {type === 'chanson' ? (
                <Music2 className="w-5 h-5 sm:w-6 sm:h-6 text-accent-contrast" />
              ) : (
                <Mic2 className="w-5 h-5 sm:w-6 sm:h-6 text-accent-contrast" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm theme-text-muted">
                {type === 'chanson' ? 'Chanson' : 'Artiste'}
              </p>
              <p className="font-semibold text-base sm:text-lg theme-text truncate">{itemName}</p>
            </div>
          </div>

          <p className="theme-text text-sm sm:text-base">
            {isFavorite
              ? `Êtes-vous sûr de vouloir retirer "${itemName}" de vos favoris ?`
              : `Voulez-vous ajouter "${itemName}" à vos favoris ?`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-3 sm:px-4 py-2 theme-card theme-hover rounded-lg font-semibold text-sm sm:text-base transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={handleToggleFavorite}
            disabled={loading}
            className={`flex-1 px-3 sm:px-4 py-2 rounded-lg font-semibold text-sm sm:text-base transition-colors disabled:opacity-50 ${
              isFavorite
                ? 'bg-danger hover:bg-danger/90 text-danger-contrast'
                : 'bg-accent hover:bg-accent/90 text-accent-contrast'
            }`}
          >
            {loading ? 'Chargement...' : (isFavorite ? 'Retirer' : 'Ajouter')}
          </button>
        </div>
      </div>
    </div>
  )
}

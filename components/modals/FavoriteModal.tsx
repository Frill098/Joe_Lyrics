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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-lg shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 border border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">
            {isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
              {type === 'chanson' ? (
                <Music2 className="w-6 h-6 text-white" />
              ) : (
                <Mic2 className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <p className="text-sm text-gray-400">
                {type === 'chanson' ? 'Chanson' : 'Artiste'}
              </p>
              <p className="font-semibold text-lg">{itemName}</p>
            </div>
          </div>

          <p className="text-gray-300">
            {isFavorite
              ? `Êtes-vous sûr de vouloir retirer "${itemName}" de vos favoris ?`
              : `Voulez-vous ajouter "${itemName}" à vos favoris ?`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={handleToggleFavorite}
            disabled={loading}
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 ${
              isFavorite
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Chargement...' : (isFavorite ? 'Retirer' : 'Ajouter')}
          </button>
        </div>
      </div>
    </div>
  )
}

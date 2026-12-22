'use client'

import { useState } from 'react'
import FavoriteModal from '@/components/modals/FavoriteModal'
import { useFavorites } from '@/components/providers/FavoritesProvider'

interface FavoriteButtonProps {
  type: 'chanson' | 'artiste'
  itemId: number
  itemName: string
  className?: string
}

export default function FavoriteButton({
  type,
  itemId,
  itemName,
  className = ''
}: FavoriteButtonProps) {
  // BUG-18 : l'état vient du contexte partagé, chargé une seule fois pour toute la session.
  // Avant, chaque bouton chargeait la liste complète des favoris de l'utilisateur.
  const { isLoading: loading, isFavorite: estFavori, setFavoriteLocally } = useFavorites()
  const [showModal, setShowModal] = useState(false)
  const isFavorite = estFavori(type, itemId)

  const handleClick = () => {
    setShowModal(true)
  }

  // La modale a déjà écrit côté serveur (toasts et 409 compris) : on reflète le résultat.
  const handleToggle = () => {
    setFavoriteLocally(type, itemId, !isFavorite)
  }

  if (loading) {
    return (
      <button
        disabled
        className={`p-2 rounded-full bg-subtle ${className}`}
      >
        <svg className="w-6 h-6 text-fg-faint animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    )
  }

  return (
    <>
      <button
        onClick={handleClick}
        className={`p-2 rounded-full transition-all ${
          isFavorite
            ? 'bg-danger hover:bg-danger/90'
            : 'bg-subtle hover:bg-subtle'
        } ${className}`}
        title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      >
        <svg
          className={`w-6 h-6 transition-all ${
            isFavorite ? 'text-danger-contrast fill-current' : 'text-fg-faint'
          }`}
          fill={isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>

      <FavoriteModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        type={type}
        itemId={itemId}
        itemName={itemName}
        isFavorite={isFavorite}
        onToggle={handleToggle}
      />
    </>
  )
}

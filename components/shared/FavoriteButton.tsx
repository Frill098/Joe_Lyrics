'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import FavoriteModal from '@/components/modals/FavoriteModal'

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
  const { data: session } = useSession()
  const [isFavorite, setIsFavorite] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session) {
      checkFavoriteStatus()
    } else {
      setLoading(false)
    }
  }, [session, itemId, type])

  const checkFavoriteStatus = async () => {
    if (!session?.user?.id) return
    
    try {
      const response = await fetch(
        `/api/favoris?utilisateur_id=${session.user.id}&type_cible=${type}`
      )
      if (response.ok) {
        const data = await response.json()
        const favorites = data.data || []
        const exists = favorites.some((fav: any) => fav.id_cible === itemId)
        setIsFavorite(exists)
      }
    } catch (error) {
      console.error('Erreur vérification favoris:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleClick = () => {
    setShowModal(true)
  }

  const handleToggle = () => {
    // Re-fetch l'état réel depuis le serveur plutôt que d'inverser localement
    checkFavoriteStatus()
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

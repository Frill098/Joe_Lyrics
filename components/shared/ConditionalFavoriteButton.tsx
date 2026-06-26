'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

interface ConditionalFavoriteButtonProps {
  chansonId: string
  initialIsFavorite?: boolean
}

export default function ConditionalFavoriteButton({ 
  chansonId, 
  initialIsFavorite = false 
}: ConditionalFavoriteButtonProps) {
  const { data: session, status } = useSession()
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite)
  const [isLoading, setIsLoading] = useState(false)

  const refetchStatus = async () => {
    if (!session?.user?.id) return
    try {
      const res = await fetch(
        `/api/favoris?utilisateur_id=${session.user.id}&type_cible=chanson&id_cible=${chansonId}`
      )
      if (!res.ok) return
      const data = await res.json()
      setIsFavorite((data.data || []).length > 0)
    } catch {}
  }

  const handleToggleFavorite = async () => {
    if (!session) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/favoris', {
        method: isFavorite ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chansonId })
      })

      if (response.status === 409) {
        setIsFavorite(true)
        return
      }

      if (response.ok) {
        await refetchStatus()
      }
    } catch (error) {
      console.error('Erreur lors de la modification du favori:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Si l'utilisateur n'est pas connecté
  if (status !== 'authenticated') {
    return (
      <div className="relative group">
        <button
          disabled
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed opacity-60"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span>Ajouter aux favoris</span>
        </button>
        
        {/* Tooltip avec lien de connexion */}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
          <div className="bg-gray-900 text-white text-sm rounded-lg py-2 px-3 whitespace-nowrap">
            <p className="mb-2">Connectez-vous pour ajouter aux favoris</p>
            <Link 
              href="/auth/login"
              className="block text-center bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs transition"
            >
              Se connecter
            </Link>
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
            <div className="border-8 border-transparent border-t-gray-900"></div>
          </div>
        </div>
      </div>
    )
  }

  // Si l'utilisateur est connecté
  return (
    <button
      onClick={handleToggleFavorite}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
        isFavorite
          ? 'bg-red-100 text-red-600 hover:bg-red-200'
          : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
      } ${isLoading ? 'opacity-50 cursor-wait' : ''}`}
    >
      <svg 
        className="w-5 h-5" 
        fill={isFavorite ? 'currentColor' : 'none'} 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      <span>
        {isLoading 
          ? 'Chargement...' 
          : isFavorite 
            ? 'Retirer des favoris' 
            : 'Ajouter aux favoris'
        }
      </span>
    </button>
  )
}

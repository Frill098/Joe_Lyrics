'use client'

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import {
  favorisKey,
  favorisSetFromResponse,
  withFavori,
  withoutFavori,
  type FavoriType,
} from '@/lib/favoris-state'

interface FavoritesContextType {
  /** L'état est-il encore en cours de chargement ? (évite un cœur vide puis rempli) */
  isLoading: boolean
  isFavorite: (type: FavoriType, id: number) => boolean
  /** Ajoute ou retire le favori. Renvoie le nouvel état, ou null si l'opération a échoué. */
  toggleFavorite: (type: FavoriType, id: number) => Promise<boolean | null>
  /**
   * Met l'état à jour localement après une écriture faite ailleurs (FavoriteModal, qui
   * possède déjà les toasts et la gestion du 409). Évite de dupliquer l'appel réseau.
   */
  setFavoriteLocally: (type: FavoriType, id: number, estFavori: boolean) => void
}

const FavoritesContext = createContext<FavoritesContextType | null>(null)

/**
 * État partagé des favoris (BUG-18).
 *
 * Chargé une seule fois par session, au lieu d'une requête par bouton affiché. Les
 * modifications sont optimistes : l'interface répond tout de suite et revient en arrière
 * si le serveur refuse.
 */
export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const userId = session?.user?.id
  const [favoris, setFavoris] = useState<ReadonlySet<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return

    if (!userId) {
      setFavoris(new Set())
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    setIsLoading(true)

    fetch('/api/favoris', { credentials: 'same-origin', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error()
        setFavoris(favorisSetFromResponse(await response.json()))
      })
      .catch(() => {
        // Hors ligne ou session expirée : aucun favori connu, les cœurs restent vides.
        if (!controller.signal.aborted) setFavoris(new Set())
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [userId, status])

  const isFavorite = useCallback(
    (type: FavoriType, id: number) => favoris.has(favorisKey(type, id)),
    [favoris]
  )

  const toggleFavorite = useCallback(
    async (type: FavoriType, id: number): Promise<boolean | null> => {
      if (!userId) return null

      const etaitFavori = favoris.has(favorisKey(type, id))
      const cible = !etaitFavori

      // Mise à jour optimiste : l'interface répond immédiatement
      setFavoris(prev => (cible ? withFavori(prev, type, id) : withoutFavori(prev, type, id)))

      try {
        const response = await fetch(
          cible ? '/api/favoris' : `/api/favoris?type_favori=${type}&id_element=${id}`,
          cible
            ? {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type_favori: type, id_element: id }),
              }
            : { method: 'DELETE' }
        )

        // 409 à l'ajout = déjà en favori : l'état optimiste est le bon.
        if (!response.ok && !(cible && response.status === 409)) throw new Error()
        return cible
      } catch {
        // Retour en arrière : l'interface ne doit pas afficher un favori que le serveur a refusé
        setFavoris(prev => (etaitFavori ? withFavori(prev, type, id) : withoutFavori(prev, type, id)))
        return null
      }
    },
    [userId, favoris]
  )

  const setFavoriteLocally = useCallback((type: FavoriType, id: number, estFavori: boolean) => {
    setFavoris(prev => (estFavori ? withFavori(prev, type, id) : withoutFavori(prev, type, id)))
  }, [])

  const value = useMemo<FavoritesContextType>(
    () => ({ isLoading, isFavorite, toggleFavorite, setFavoriteLocally }),
    [isLoading, isFavorite, toggleFavorite, setFavoriteLocally]
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites doit être utilisé dans FavoritesProvider')
  return ctx
}

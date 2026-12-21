'use client'

import { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'
import { lyricsUrlForSlug } from '@/lib/offline-cache'

/** Réponse de /api/favoris : un tableau de favoris enrichis (lib/api-response.ts → { data }) */
interface FavoriEntry {
  type_cible?: unknown
  chanson?: { slug?: unknown } | null
}

export function slugsFromFavoris(payload: unknown): string[] {
  const data = (payload as { data?: unknown } | null)?.data
  if (!Array.isArray(data)) return []

  const slugs = (data as FavoriEntry[])
    .map(favori => favori?.chanson?.slug)
    .filter((slug): slug is string => typeof slug === 'string' && slug.length > 0)

  // Un même chant peut revenir deux fois : on ne le télécharge qu'une fois.
  return [...new Set(slugs)]
}

/**
 * Demande au service worker d'enregistrer les paroles des chansons favorites (UI-27).
 * Silencieux : l'utilisateur n'a rien à faire, et un échec n'interrompt jamais la navigation.
 */
async function cacheFavoriteLyrics(worker: ServiceWorker) {
  try {
    const response = await fetch('/api/favoris?type_cible=chanson', { credentials: 'same-origin' })
    // Visiteur non connecté (401) : il n'y a pas de favoris à enregistrer.
    if (!response.ok) return

    const slugs = slugsFromFavoris(await response.json())
    if (slugs.length === 0) return

    worker.postMessage({ type: 'cache-lyrics', urls: slugs.map(lyricsUrlForSlug) })
  } catch {
    // Hors ligne au lancement : les paroles déjà enregistrées restent disponibles.
  }
}

/**
 * Met l'application en service hors ligne (Lot 6) :
 * - enregistre le service worker,
 * - garde les paroles des favoris sur l'appareil,
 * - affiche un bandeau discret quand la connexion est perdue (UI-28).
 */
export default function OfflineProvider() {
  const [isOffline, setIsOffline] = useState(false)

  useEffect(() => {
    // navigator.onLine n'est lu qu'après le montage : le rendu serveur ne connaît pas l'état réseau.
    setIsOffline(!navigator.onLine)

    const goOffline = () => setIsOffline(true)
    const goOnline = () => setIsOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)

    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    let cancelled = false

    navigator.serviceWorker
      .register('/sw.js')
      .then(async () => {
        const registration = await navigator.serviceWorker.ready
        if (cancelled) return
        const worker = registration.active
        if (worker) await cacheFavoriteLyrics(worker)
      })
      .catch(() => {
        // Navigateur sans service worker, mode privé ou contexte non sécurisé : le site reste utilisable en ligne.
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (!isOffline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3 py-1.5 rounded-full theme-card shadow-lg text-sm theme-text-muted"
    >
      <WifiOff size={14} aria-hidden="true" />
      Hors ligne
    </div>
  )
}

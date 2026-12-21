'use client'

import { useEffect } from 'react'

/**
 * Garde l'écran allumé tant que `enabled` est vrai (lecture en cours, mode chorale…).
 * Redemandé au retour sur l'onglet (le navigateur le relâche quand la page est masquée).
 * Navigateur sans Wake Lock ou demande refusée (économie d'énergie) : l'écran suit
 * simplement le réglage du téléphone.
 */
export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    const wakeLock = typeof navigator === 'undefined' ? undefined : navigator.wakeLock
    if (!enabled || !wakeLock) return

    let sentinel: WakeLockSentinel | null = null
    let cancelled = false

    const acquire = async () => {
      if (document.visibilityState !== 'visible' || sentinel) return
      try {
        const obtained = await wakeLock.request('screen')
        if (cancelled) await obtained.release()
        else sentinel = obtained
      } catch (error) {
        console.warn('[écran allumé] demande refusée, réglage du téléphone conservé', error)
      }
    }

    const onVisibilityChange = () => {
      // Le navigateur relâche le verrou quand la page est masquée : on le redemande au retour
      if (document.visibilityState === 'visible') {
        sentinel = null
        void acquire()
      }
    }

    void acquire()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibilityChange)
      sentinel?.release().catch(error => console.warn('[écran allumé] libération impossible', error))
    }
  }, [enabled])
}

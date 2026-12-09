'use client'

import { useCallback, useEffect, useState, type RefObject } from 'react'

/** Touches qui font défiler la page : l'utilisateur reprend la main */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

interface LyricsFollowOptions {
  /** Index de la ligne en cours (-1 : aucune) */
  activeLine: number
  /** Suivi actif (paroles synchronisées de la piste en lecture) */
  enabled: boolean
  /** Élément qui contient les lignes [data-line] */
  containerRef: RefObject<HTMLElement | null>
  /** Les paroles défilent dans ce conteneur (lecteur plein écran) plutôt qu'avec la page */
  scrollsInContainer?: boolean
}

/**
 * Garde la ligne en cours au centre de l'écran. Dès que l'utilisateur fait défiler lui-même
 * (molette, doigt, clavier), le suivi se met en pause jusqu'à `resume()`
 * (bouton « Revenir à la ligne en cours »).
 */
export function useLyricsFollow({ activeLine, enabled, containerRef, scrollsInContainer = false }: LyricsFollowOptions) {
  const [paused, setPaused] = useState(false)

  // Gestes de l'utilisateur (et non l'événement scroll, déclenché aussi par le suivi automatique)
  useEffect(() => {
    if (!enabled) return
    const target: HTMLElement | Window | null = scrollsInContainer ? containerRef.current : window
    if (!target) return
    const pause = () => setPaused(true)
    const onKeyDown = (event: Event) => {
      if (SCROLL_KEYS.has((event as KeyboardEvent).key)) pause()
    }
    target.addEventListener('wheel', pause, { passive: true })
    target.addEventListener('touchmove', pause, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      target.removeEventListener('wheel', pause)
      target.removeEventListener('touchmove', pause)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [enabled, scrollsInContainer, containerRef])

  const scrollToActive = useCallback(() => {
    if (activeLine < 0) return
    const line = containerRef.current?.querySelector<HTMLElement>(`[data-line="${activeLine}"]`)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    line?.scrollIntoView?.({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [activeLine, containerRef])

  useEffect(() => {
    if (enabled && !paused) scrollToActive()
  }, [enabled, paused, scrollToActive])

  const resume = useCallback(() => setPaused(false), [])

  return { paused: enabled && paused, resume }
}

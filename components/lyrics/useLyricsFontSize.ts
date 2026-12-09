'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  LYRICS_SIZES,
  DEFAULT_LYRICS_SIZE_INDEX,
  LYRICS_SIZE_STORAGE_KEY,
  clampSizeIndex,
  parseStoredSizeIndex,
} from '@/lib/lyrics-size'

function readStored(): number {
  try {
    return parseStoredSizeIndex(window.localStorage.getItem(LYRICS_SIZE_STORAGE_KEY))
  } catch {
    // Stockage bloqué (navigation privée, données effacées) : taille par défaut
    return DEFAULT_LYRICS_SIZE_INDEX
  }
}

function store(index: number): void {
  try {
    window.localStorage.setItem(LYRICS_SIZE_STORAGE_KEY, String(index))
  } catch {
    // Stockage bloqué : la taille reste valable pour la page en cours, sans être mémorisée
  }
}

/** Taille du texte des paroles (A− / A+), mémorisée sur l'appareil */
export function useLyricsFontSize() {
  const [index, setIndex] = useState(DEFAULT_LYRICS_SIZE_INDEX)

  // Lecture après le premier rendu : le rendu serveur reste identique (pas d'écart d'hydratation)
  useEffect(() => setIndex(readStored()), [])

  const change = useCallback((delta: number) => {
    setIndex(current => {
      const next = clampSizeIndex(current + delta)
      store(next)
      return next
    })
  }, [])

  return {
    size: LYRICS_SIZES[index],
    increase: () => change(1),
    decrease: () => change(-1),
    canIncrease: index < LYRICS_SIZES.length - 1,
    canDecrease: index > 0,
  }
}

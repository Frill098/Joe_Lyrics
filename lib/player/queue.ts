/**
 * Logique pure de la file de lecture (aucune dépendance React) — testée dans tests/lib/queue.test.ts.
 */

export type RepeatMode = 'none' | 'one' | 'all'

export interface QueueItem {
  id: number
}

export interface QueueState<T extends QueueItem> {
  queue: T[]
  index: number
  /** Ordre de lecture aléatoire (indices de `queue`), calculé une fois à l'activation */
  shuffleOrder: number[] | null
}

export const emptyQueue = <T extends QueueItem>(): QueueState<T> => ({ queue: [], index: 0, shuffleOrder: null })

/** Mélange de Fisher-Yates ; la piste courante est placée en tête */
export function shuffledOrder(length: number, current: number, random: () => number = Math.random): number[] {
  const rest = Array.from({ length }, (_, i) => i).filter(i => i !== current)
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[rest[i], rest[j]] = [rest[j], rest[i]]
  }
  return length > 0 ? [current, ...rest] : []
}

/** Retire les doublons (même id) en gardant la première occurrence */
export function dedupe<T extends QueueItem>(tracks: T[]): T[] {
  const seen = new Set<number>()
  return tracks.filter(t => (seen.has(t.id) ? false : (seen.add(t.id), true)))
}

/**
 * Démarre une piste.
 *  - avec `newQueue` : la file est remplacée (lecture d'un album, d'une playlist…)
 *  - sans : la piste est jouée depuis la file si elle y est, sinon insérée juste après la piste courante
 */
export function startTrack<T extends QueueItem>(state: QueueState<T>, track: T, newQueue?: T[]): QueueState<T> {
  if (newQueue) {
    const queue = dedupe(newQueue.some(t => t.id === track.id) ? newQueue : [track, ...newQueue])
    return { queue, index: Math.max(0, queue.findIndex(t => t.id === track.id)), shuffleOrder: null }
  }

  const existing = state.queue.findIndex(t => t.id === track.id)
  if (existing !== -1) {
    return { ...state, index: existing }
  }

  if (state.queue.length === 0) {
    return { queue: [track], index: 0, shuffleOrder: null }
  }

  const insertAt = state.index + 1
  const queue = [...state.queue.slice(0, insertAt), track, ...state.queue.slice(insertAt)]
  return { queue, index: insertAt, shuffleOrder: null }
}

/**
 * Index de la piste suivante, ou null si la lecture doit s'arrêter.
 * Peut renvoyer l'index courant (un seul titre en « répéter tout ») : il faut alors relancer la piste.
 */
export function nextIndex<T extends QueueItem>(state: QueueState<T>, repeat: RepeatMode): number | null {
  const { queue, index, shuffleOrder } = state
  if (queue.length === 0) return null

  if (shuffleOrder && shuffleOrder.length === queue.length) {
    const position = shuffleOrder.indexOf(index)
    if (position + 1 < shuffleOrder.length) return shuffleOrder[position + 1]
    return repeat === 'all' ? shuffleOrder[0] : null
  }

  if (index + 1 < queue.length) return index + 1
  return repeat === 'all' ? 0 : null
}

/** Index de la piste précédente (reste sur la première) */
export function prevIndex<T extends QueueItem>(state: QueueState<T>): number {
  const { index, shuffleOrder } = state
  if (shuffleOrder && shuffleOrder.length === state.queue.length) {
    const position = shuffleOrder.indexOf(index)
    return position > 0 ? shuffleOrder[position - 1] : index
  }
  return Math.max(0, index - 1)
}

/** Ajoute une piste en fin de file (sans doublon) */
export function addToQueue<T extends QueueItem>(state: QueueState<T>, track: T): QueueState<T> {
  if (state.queue.some(t => t.id === track.id)) return state
  const queue = [...state.queue, track]
  return {
    ...state,
    queue,
    shuffleOrder: state.shuffleOrder ? [...state.shuffleOrder, queue.length - 1] : null,
  }
}

/** Retire une piste ; l'index courant est ajusté pour continuer sur la même piste */
export function removeFromQueue<T extends QueueItem>(state: QueueState<T>, id: number): QueueState<T> {
  const removed = state.queue.findIndex(t => t.id === id)
  if (removed === -1) return state

  const queue = state.queue.filter((_, i) => i !== removed)
  let index = state.index
  if (removed < state.index) index -= 1
  index = Math.min(Math.max(0, index), Math.max(0, queue.length - 1))

  const shuffleOrder = state.shuffleOrder
    ? state.shuffleOrder.filter(i => i !== removed).map(i => (i > removed ? i - 1 : i))
    : null

  return { queue, index, shuffleOrder }
}

/** Active / désactive l'ordre aléatoire */
export function setShuffle<T extends QueueItem>(state: QueueState<T>, enabled: boolean, random?: () => number): QueueState<T> {
  return { ...state, shuffleOrder: enabled ? shuffledOrder(state.queue.length, state.index, random) : null }
}

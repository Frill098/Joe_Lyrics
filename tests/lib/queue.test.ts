import { describe, it, expect } from 'vitest'
import {
  emptyQueue, startTrack, nextIndex, prevIndex, addToQueue, removeFromQueue, setShuffle, shuffledOrder,
  type QueueState,
} from '@/lib/player/queue'

const t = (id: number) => ({ id })
const state = (ids: number[], index = 0): QueueState<{ id: number }> => ({ queue: ids.map(t), index, shuffleOrder: null })

describe('startTrack', () => {
  it('une chanson lancée seule entre dans la file (BUG-10)', () => {
    const s = startTrack(emptyQueue(), t(5))
    expect(s.queue.map(x => x.id)).toEqual([5])
    expect(nextIndex(s, 'none')).toBeNull()
  })

  it('insère une nouvelle chanson juste après la piste courante', () => {
    const s = startTrack(state([1, 2, 3], 0), t(9))
    expect(s.queue.map(x => x.id)).toEqual([1, 9, 2, 3])
    expect(s.index).toBe(1)
    expect(s.queue[nextIndex(s, 'none')!].id).toBe(2)
  })

  it('rejoue une chanson déjà présente sans la dupliquer', () => {
    const s = startTrack(state([1, 2, 3], 0), t(3))
    expect(s.queue).toHaveLength(3)
    expect(s.index).toBe(2)
  })

  it('remplace la file (album) et retire les doublons', () => {
    const s = startTrack(state([7], 0), t(2), [t(1), t(2), t(2), t(3)])
    expect(s.queue.map(x => x.id)).toEqual([1, 2, 3])
    expect(s.index).toBe(1)
  })
})

describe('nextIndex / prevIndex', () => {
  it('s’arrête en fin de file sans répétition', () => {
    expect(nextIndex(state([1, 2], 1), 'none')).toBeNull()
  })

  it('reboucle en « répéter tout »', () => {
    expect(nextIndex(state([1, 2], 1), 'all')).toBe(0)
  })

  it('un seul titre en « répéter tout » renvoie le même index (à relancer — BUG-11)', () => {
    expect(nextIndex(state([1], 0), 'all')).toBe(0)
  })

  it('précédent ne descend pas sous 0', () => {
    expect(prevIndex(state([1, 2], 0))).toBe(0)
    expect(prevIndex(state([1, 2], 1))).toBe(0)
  })
})

describe('mode aléatoire (BUG-12)', () => {
  it('Fisher-Yates : permutation complète commençant par la piste courante', () => {
    const order = shuffledOrder(6, 2)
    expect(order[0]).toBe(2)
    expect([...order].sort()).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('joue chaque titre une seule fois puis s’arrête', () => {
    let s = setShuffle(state([1, 2, 3, 4], 0), true)
    const played = [s.index]
    let next = nextIndex(s, 'none')
    while (next !== null) {
      played.push(next)
      s = { ...s, index: next }
      next = nextIndex(s, 'none')
    }
    expect(played).toHaveLength(4)
    expect(new Set(played).size).toBe(4)
  })
})

describe('addToQueue / removeFromQueue (BUG-13)', () => {
  it('n’ajoute pas de doublon', () => {
    expect(addToQueue(state([1, 2]), t(2)).queue).toHaveLength(2)
  })

  it('retirer une piste AVANT la courante conserve la piste courante', () => {
    const s = removeFromQueue(state([1, 2, 3, 4], 2), 1)
    expect(s.queue[s.index].id).toBe(3)
  })

  it('retirer la dernière piste courante reste dans les bornes', () => {
    const s = removeFromQueue(state([1, 2], 1), 2)
    expect(s.index).toBe(0)
  })

  it('met à jour l’ordre aléatoire après retrait', () => {
    const s = removeFromQueue({ queue: [t(1), t(2), t(3)], index: 0, shuffleOrder: [0, 2, 1] }, 2)
    expect(s.shuffleOrder).toEqual([0, 1])
  })
})

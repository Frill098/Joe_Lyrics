import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { addToQueue, startTrack, emptyQueue } from '@/lib/player/queue'

const code = readFileSync(join(process.cwd(), 'components/player/QueueList.tsx'), 'utf8')

/**
 * BUG-13 : une clé React qui contient la position change pour tous les titres suivants
 * dès qu'on en retire un — React les recrée au lieu de les déplacer. La file garantit
 * l'unicité des identifiants, l'identifiant seul suffit donc comme clé.
 */
describe('clés de la file d’attente (BUG-13)', () => {
  it('la clé ne dépend pas de la position', () => {
    expect(code).toContain('key={track.id}')
    expect(code).not.toMatch(/key=\{`\$\{track\.id\}-\$\{index\}`\}/)
  })

  it('la file ne peut pas contenir deux fois le même identifiant (clé unique garantie)', () => {
    const t = (id: number) => ({ id })
    let s = startTrack(emptyQueue(), t(1), [t(1), t(2), t(1), t(3)])
    s = addToQueue(s, t(2))
    const ids = s.queue.map(x => x.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

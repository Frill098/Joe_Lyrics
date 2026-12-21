import { describe, it, expect, vi } from 'vitest'
import { backfillCoverColors, type BackfillDeps } from '@/lib/cover-backfill'

function deps(colors: Record<string, string | null>): BackfillDeps {
  return {
    findAlbums: vi.fn(async () => Object.keys(colors).map((couverture, i) => ({ id_album: i + 1, titre: `Album ${i + 1}`, couverture }))),
    computeColor: vi.fn(async (url: string) => colors[url]),
    saveColor: vi.fn(async () => undefined),
    log: vi.fn(),
  }
}

describe('rattrapage des couleurs de couverture (UI-24)', () => {
  it('simulation : calcule et affiche, n’écrit rien', async () => {
    const d = deps({ 'https://a/1.webp': '#112233', 'https://a/2.webp': null })
    const report = await backfillCoverColors(d, false)
    expect(report).toEqual({ total: 2, computed: 1, failed: 1, written: 0 })
    expect(d.saveColor).not.toHaveBeenCalled()
  })

  it('application : écrit chaque couleur calculée, ignore les échecs', async () => {
    const d = deps({ 'https://a/1.webp': '#112233', 'https://a/2.webp': null, 'https://a/3.webp': '#445566' })
    const report = await backfillCoverColors(d, true)
    expect(report).toEqual({ total: 3, computed: 2, failed: 1, written: 2 })
    expect(d.saveColor).toHaveBeenCalledWith(1, '#112233')
    expect(d.saveColor).toHaveBeenCalledWith(3, '#445566')
  })
})

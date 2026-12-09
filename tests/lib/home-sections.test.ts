import { describe, it, expect, vi, beforeEach } from 'vitest'

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    parametre: { findUnique: vi.fn() },
    chanson: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), count: vi.fn() },
    ecoute: { findMany: vi.fn() },
    artiste: { findMany: vi.fn(), count: vi.fn() },
    album: { findMany: vi.fn(), count: vi.fn() },
  },
}))

vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: vi.fn() }))

import { getChantDuJour, beninDayNumber, CHANT_DU_JOUR_KEY } from '@/lib/data/chant-du-jour'
import { getRecentlyPlayed } from '@/lib/data/reprendre'
import { getHomeData } from '@/lib/data/home'

const LYRICS = JSON.stringify([
  { timestamp: 0, text: 'À toi la gloire, ô Ressuscité !' },
  { timestamp: -1, text: '' },
  { timestamp: 4, text: 'À toi la victoire pour l’éternité !' },
  { timestamp: 9, text: 'Brillant de lumière' },
])
const chanson = (id: number, extra: Record<string, unknown> = {}) => ({
  id_chanson: id, slug: `c${id}`, titre: `Chant ${id}`, duree: null, image_url: null, youtube_url: null,
  artiste: { nom: 'A', slug: 'a' }, album: null, lyrics_synchronises: LYRICS, ...extra,
})

beforeEach(() => vi.clearAllMocks())

describe('chant du jour (UI-15)', () => {
  it('jour béninois : bascule à minuit heure de Cotonou (UTC+1)', () => {
    const avantMinuit = beninDayNumber(new Date('2026-12-09T22:59:00Z'))
    const apresMinuit = beninDayNumber(new Date('2026-12-09T23:01:00Z'))
    expect(apresMinuit).toBe(avantMinuit + 1)
  })

  it('choix de l’admin prioritaire, avec un extrait de deux lignes', async () => {
    prismaMock.parametre.findUnique.mockResolvedValue({ cle: CHANT_DU_JOUR_KEY, valeur: 'c7' })
    prismaMock.chanson.findUnique.mockResolvedValue(chanson(7))
    const result = await getChantDuJour()
    expect(result?.chanson.slug).toBe('c7')
    expect(result?.choisiParAdmin).toBe(true)
    expect(result?.extrait).toEqual(['À toi la gloire, ô Ressuscité !', 'À toi la victoire pour l’éternité !'])
    expect(result?.chanson).not.toHaveProperty('lyrics_synchronises')
  })

  it('sans choix (ou chant supprimé) : tirage du jour parmi les chants avec paroles', async () => {
    prismaMock.parametre.findUnique.mockResolvedValue({ cle: CHANT_DU_JOUR_KEY, valeur: 'supprime' })
    prismaMock.chanson.findUnique.mockResolvedValue(null)
    prismaMock.chanson.count.mockResolvedValue(5)
    prismaMock.chanson.findFirst.mockResolvedValue(chanson(3))
    const now = new Date('2026-12-09T10:00:00Z')
    const result = await getChantDuJour(now)
    expect(result?.choisiParAdmin).toBe(false)
    expect(prismaMock.chanson.findFirst.mock.calls[0][0].skip).toBe(beninDayNumber(now) % 5)
  })

  it('catalogue vide : pas de chant du jour (la section disparaît)', async () => {
    prismaMock.parametre.findUnique.mockResolvedValue(null)
    prismaMock.chanson.count.mockResolvedValue(0)
    expect(await getChantDuJour()).toBeNull()
  })
})

describe('Reprendre (UI-15)', () => {
  it('dernières chansons écoutées, sans doublon, dans l’ordre, 6 au plus', async () => {
    const ids = [4, 2, 4, 9, 2, 1, 5, 6, 7, 8]
    prismaMock.ecoute.findMany.mockResolvedValue(ids.map(id => ({ chanson: chanson(id) })))
    const result = await getRecentlyPlayed(12)
    expect(result.map(c => c.id_chanson)).toEqual([4, 2, 9, 1, 5, 6])
    expect(prismaMock.ecoute.findMany.mock.calls[0][0].where).toEqual({ id_utilisateur: 12 })
  })
})

describe('données de l’accueil (UI-15)', () => {
  it('tendances = chansons écoutées seulement ; moments sans chant masqués', async () => {
    prismaMock.parametre.findUnique.mockResolvedValue(null)
    prismaMock.chanson.findFirst.mockResolvedValue(chanson(1))
    prismaMock.chanson.findMany.mockResolvedValue([])
    prismaMock.artiste.findMany.mockResolvedValue([])
    prismaMock.album.findMany.mockResolvedValue([])
    prismaMock.artiste.count.mockResolvedValue(0)
    prismaMock.album.count.mockResolvedValue(0)
    const parMoment: Record<string, number> = { louange: 4, adoration: 0, mariage: 2 }
    prismaMock.chanson.count.mockImplementation(async (args?: { where?: { moments?: { has: string } } }) =>
      args?.where?.moments ? parMoment[args.where.moments.has] ?? 0 : 10
    )

    const data = await getHomeData()

    expect(prismaMock.chanson.findMany.mock.calls[0][0].where).toEqual({ ecoutes: { some: {} } })
    expect(data.moments).toEqual([{ value: 'louange', count: 4 }, { value: 'mariage', count: 2 }])
    expect(data.chantDuJour?.chanson.slug).toBe('c1')
  })
})

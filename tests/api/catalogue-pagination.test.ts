import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    artiste: { findMany: vi.fn(), count: vi.fn() },
    album: { findMany: vi.fn(), count: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: vi.fn(async () => null) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(async () => undefined), logModificationDansTransaction: vi.fn(async () => ({ id_historique: 1 })) }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))

import { GET as listArtistes } from '@/app/api/artistes/route'
import { GET as listAlbums } from '@/app/api/albums/route'

beforeEach(() => {
  vi.clearAllMocks()
  prismaMock.artiste.findMany.mockResolvedValue([])
  prismaMock.album.findMany.mockResolvedValue([])
  prismaMock.artiste.count.mockResolvedValue(137)
  prismaMock.album.count.mockResolvedValue(42)
})

/**
 * Pagination du catalogue (P0 du cahier des charges).
 * Sans le total dans la réponse, l'interface ne peut pas savoir s'il reste des pages :
 * elle est obligée de tout charger d'un coup, ce que faisaient les pages artistes et albums.
 */
describe('pagination des artistes', () => {
  it('renvoie le total et le nombre de pages', async () => {
    const res = await listArtistes(new NextRequest('http://localhost/api/artistes?page=1&limit=24'))
    const body = await res.json()
    expect(res.status).toBe(200)
    expect(body.data.pagination).toEqual({ total: 137, page: 1, limit: 24, totalPages: 6 })
  })

  it('demande bien une seule page à la base, pas tout le catalogue', async () => {
    await listArtistes(new NextRequest('http://localhost/api/artistes?page=3&limit=24'))
    const appel = prismaMock.artiste.findMany.mock.calls[0][0]
    expect(appel.take).toBe(24)
    expect(appel.skip).toBe(48)
  })

  it('compte avec le même filtre que la liste (sinon le total est faux)', async () => {
    await listArtistes(new NextRequest('http://localhost/api/artistes?search=ange'))
    const where = prismaMock.artiste.findMany.mock.calls[0][0].where
    expect(prismaMock.artiste.count.mock.calls[0][0]).toEqual({ where })
  })

  it('reste exploitable sans paramètres (page 1 par défaut)', async () => {
    const res = await listArtistes(new NextRequest('http://localhost/api/artistes'))
    const body = await res.json()
    expect(body.data.pagination.page).toBe(1)
    expect(prismaMock.artiste.findMany.mock.calls[0][0].take).toBeGreaterThan(0)
  })
})

describe('pagination des albums', () => {
  it('renvoie le total et le nombre de pages', async () => {
    const res = await listAlbums(new NextRequest('http://localhost/api/albums?page=1&limit=20'))
    const body = await res.json()
    expect(res.status).toBe(200)
    expect(body.data.pagination).toEqual({ total: 42, page: 1, limit: 20, totalPages: 3 })
  })

  it('demande bien une seule page à la base', async () => {
    await listAlbums(new NextRequest('http://localhost/api/albums?page=2&limit=20'))
    const appel = prismaMock.album.findMany.mock.calls[0][0]
    expect(appel.take).toBe(20)
    expect(appel.skip).toBe(20)
  })

  it('compte avec le même filtre que la liste', async () => {
    await listAlbums(new NextRequest('http://localhost/api/albums?search=foi'))
    const where = prismaMock.album.findMany.mock.calls[0][0].where
    expect(prismaMock.album.count.mock.calls[0][0]).toEqual({ where })
  })
})

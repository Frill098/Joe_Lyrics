import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    playlist: { findMany: vi.fn() },
    playlistChanson: { findMany: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...a: unknown[]) => getServerSession(...a) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))

import { GET as listPlaylists } from '@/app/api/playlists/route'

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'user', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'user' })
  prismaMock.playlist.findMany.mockResolvedValue([
    { id_playlist: 1, nom: 'Louange', _count: { chansons: 3 }, chansons: [] },
    { id_playlist: 2, nom: 'Veillée', _count: { chansons: 0 }, chansons: [] },
  ])
  prismaMock.playlistChanson.findMany.mockResolvedValue([{ id_playlist: 1 }])
})

const ctx = { params: Promise.resolve({}) }
const req = (url: string) => new NextRequest(url)

/**
 * BUG-19 / ERR-02 : la modale « Ajouter à une playlist » interrogeait l'API une fois par
 * playlist, et séquentiellement (for + await) : 10 playlists = 11 allers-retours en série.
 * L'API renvoie désormais l'information en une seule requête.
 */
describe('playlists avec « contientChanson » (BUG-19)', () => {
  it('indique quelles playlists contiennent déjà la chanson', async () => {
    const res = await listPlaylists(req('http://localhost/api/playlists?chanson_id=7'), ctx)
    const body = await res.json()
    expect(res.status).toBe(200)
    expect(body.data[0].contientChanson).toBe(true)
    expect(body.data[1].contientChanson).toBe(false)
  })

  it('une seule requête supplémentaire, pas une par playlist', async () => {
    await listPlaylists(req('http://localhost/api/playlists?chanson_id=7'), ctx)
    expect(prismaMock.playlistChanson.findMany).toHaveBeenCalledTimes(1)
  })

  it('la requête est limitée aux playlists de l’utilisateur', async () => {
    await listPlaylists(req('http://localhost/api/playlists?chanson_id=7'), ctx)
    const where = prismaMock.playlistChanson.findMany.mock.calls[0][0].where
    expect(where.id_chanson).toBe(7)
    expect(where.id_playlist).toEqual({ in: [1, 2] })
  })

  it('sans chanson_id, aucune requête supplémentaire', async () => {
    const res = await listPlaylists(req('http://localhost/api/playlists'), ctx)
    const body = await res.json()
    expect(res.status).toBe(200)
    expect(prismaMock.playlistChanson.findMany).not.toHaveBeenCalled()
    expect(body.data[0].contientChanson).toBeUndefined()
  })

  it('un chanson_id invalide est ignoré au lieu de faire échouer la liste', async () => {
    const res = await listPlaylists(req('http://localhost/api/playlists?chanson_id=abc'), ctx)
    expect(res.status).toBe(200)
    expect(prismaMock.playlistChanson.findMany).not.toHaveBeenCalled()
  })
})

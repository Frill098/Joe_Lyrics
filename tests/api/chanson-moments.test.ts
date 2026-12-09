import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    chanson: { create: vi.fn(), findMany: vi.fn(), count: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(async () => undefined) }))
vi.mock('@/lib/notifications', () => ({ notifyNewSong: vi.fn(async () => undefined), notifyArtisteSubscribers: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))

import { GET as listChansons, POST as createChanson } from '@/app/api/chansons/route'

const ctx = { params: Promise.resolve({}) }

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
})

describe('moments des chansons — API (UI-14)', () => {
  it('création : les moments choisis sont enregistrés', async () => {
    prismaMock.chanson.create.mockResolvedValue({
      id_chanson: 3, titre: 'T', slug: 't', est_single: true, youtube_url: null,
      moments: ['louange'], artiste: { nom: 'A' }, album: null,
    })
    const req = new NextRequest('http://localhost/api/chansons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titre: 'T', slug: 't', id_artiste: 1, est_single: true, moments: ['louange', 'veillee'] }),
    })
    const res = await createChanson(req, ctx)
    expect(res.status).toBe(201)
    expect(prismaMock.chanson.create.mock.calls[0][0].data.moments).toEqual(['louange', 'veillee'])
  })

  it('liste : renvoie les moments (sinon le formulaire admin les effacerait à la modification)', async () => {
    prismaMock.chanson.findMany.mockResolvedValue([])
    prismaMock.chanson.count.mockResolvedValue(0)
    await listChansons(new NextRequest('http://localhost/api/chansons?limit=10'), ctx)
    expect(prismaMock.chanson.findMany.mock.calls[0][0].select.moments).toBe(true)
  })
})

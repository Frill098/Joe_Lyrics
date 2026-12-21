import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    artiste: { findUnique: vi.fn(), create: vi.fn() },
    ecoute: { deleteMany: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(async () => undefined), logModificationDansTransaction: vi.fn(async () => ({ id_historique: 1 })) }))
vi.mock('@/lib/notifications', () => ({ notifyNewArtiste: vi.fn(), notifyArtisteSubscribers: vi.fn() }))
// Hors serveur Next, revalidateTag exige un contexte de rendu : invalidation du cache simulée (testée dans catalogue-cache.test.ts)
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))

import { POST as createArtiste } from '@/app/api/artistes/route'
import { DELETE as clearHistory } from '@/app/api/ecoutes/route'

const ctx = { params: Promise.resolve({}) }
const session = (id: number, role: 'admin' | 'user') => ({ user: { id: String(id), role, name: 'n', email: 'n@n.fr' } })

beforeEach(() => {
  vi.clearAllMocks()
})

describe('BUG-06 — routes enveloppées par withAdmin / withAuth', () => {
  it('création d’artiste par un admin → 201', async () => {
    getServerSession.mockResolvedValue(session(1, 'admin'))
    prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
    prismaMock.artiste.findUnique.mockResolvedValue(null)
    prismaMock.artiste.create.mockResolvedValue({ id_artiste: 8, nom: 'Joe', slug: 'joe', photo: null, biographie: null, liens_sociaux: null })

    const res = await createArtiste(
      new NextRequest('http://localhost/api/artistes', {
        method: 'POST',
        body: JSON.stringify({ nom: 'Joe', slug: 'joe' }),
        headers: { 'Content-Type': 'application/json' },
      }),
      ctx
    )
    expect(res.status).toBe(201)
    expect((await res.json()).data.slug).toBe('joe')
  })

  it('vider l’historique → 200, limité à l’utilisateur de la session', async () => {
    getServerSession.mockResolvedValue(session(12, 'user'))
    prismaMock.ecoute.deleteMany.mockResolvedValue({ count: 3 })

    const res = await clearHistory(new NextRequest('http://localhost/api/ecoutes', { method: 'DELETE' }), ctx)
    expect(res.status).toBe(200)
    expect(prismaMock.ecoute.deleteMany.mock.calls[0][0].where).toEqual({ id_utilisateur: 12 })
  })
})

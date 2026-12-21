import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock, notifyNewSong, afterMock } = vi.hoisted(() => {
  const chanson = { create: vi.fn(), findMany: vi.fn(), count: vi.fn() }
  const historiqueModification = { create: vi.fn() }
  const tx = { chanson, historiqueModification }
  return {
    getServerSession: vi.fn(),
    notifyNewSong: vi.fn(async (_params: unknown) => undefined),
    afterMock: vi.fn((fn: () => unknown) => { void fn() }),
    prismaMock: {
      utilisateur: { findUnique: vi.fn() },
      chanson,
      historiqueModification,
      // $transaction reçoit un callback et lui passe le client transactionnel
      $transaction: vi.fn(async (cb: (c: typeof tx) => unknown) => cb(tx)),
    },
  }
})

vi.mock('next-auth', () => ({ getServerSession: (...a: unknown[]) => getServerSession(...a) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/notifications', () => ({
  notifyNewSong: (params: unknown) => notifyNewSong(params),
  notifyArtisteSubscribers: vi.fn(),
}))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))
vi.mock('next/server', async importOriginal => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (fn: () => unknown) => afterMock(fn),
}))

import { POST as createChanson } from '@/app/api/chansons/route'

const ctx = { params: Promise.resolve({}) }

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
  prismaMock.chanson.create.mockResolvedValue({
    id_chanson: 3, id_artiste: 8, titre: 'T', slug: 't', est_single: true,
    youtube_url: null, image_url: null, moments: [], artiste: { nom: 'A' }, album: null,
  })
  prismaMock.historiqueModification.create.mockResolvedValue({ id_historique: 1 })
})

const requete = () => new NextRequest('http://localhost/api/chansons', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ titre: 'T', slug: 't', id_artiste: 8 }),
})

/**
 * DB-12 : la création et son entrée de journal doivent être atomiques (sinon une panne
 * entre les deux laisse une chanson sans trace d'audit), et les notifications aux abonnés
 * ne doivent plus bloquer la réponse de l'admin.
 */
describe('création d’une chanson (DB-12)', () => {
  it('la création et le journal d’audit sont dans une transaction', async () => {
    const res = await createChanson(requete(), ctx)
    expect(res.status).toBe(201)
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1)
  })

  it('l’entrée de journal est écrite par le client transactionnel', async () => {
    await createChanson(requete(), ctx)
    expect(prismaMock.historiqueModification.create).toHaveBeenCalled()
  })

  it('les notifications ne bloquent pas la réponse (after)', async () => {
    await createChanson(requete(), ctx)
    expect(afterMock).toHaveBeenCalled()
  })

  it('les abonnés sont bien notifiés', async () => {
    await createChanson(requete(), ctx)
    expect(notifyNewSong).toHaveBeenCalledWith(
      expect.objectContaining({ artisteId: 8, chansonSlug: 't' })
    )
  })

  it('une notification en échec ne fait pas échouer la création', async () => {
    notifyNewSong.mockRejectedValueOnce(new Error('SMTP indisponible'))
    const res = await createChanson(requete(), ctx)
    expect(res.status).toBe(201)
  })
})

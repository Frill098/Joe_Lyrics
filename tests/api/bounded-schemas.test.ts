import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    playlist: { findUnique: vi.fn(), update: vi.fn() },
    notification: { updateMany: vi.fn(), deleteMany: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))

import { PATCH as patchPlaylist } from '@/app/api/playlists/[id]/route'
import { PATCH as markRead, DELETE as deleteNotifications } from '@/app/api/notifications/route'

const send = (url: string, method: string, body: unknown) =>
  new NextRequest(`http://localhost${url}`, { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })
const ctx = { params: Promise.resolve({ id: '3' }) }

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'n', email: 'n@n.fr' } })
  prismaMock.playlist.findUnique.mockResolvedValue({ id_playlist: 3, id_utilisateur: 5 })
  prismaMock.playlist.update.mockResolvedValue({ id_playlist: 3 })
})

describe('SEC-15 — PATCH /api/playlists/[id]', () => {
  const patch = (body: unknown) => patchPlaylist(send('/api/playlists/3', 'PATCH', body), ctx)

  it('nom trop long → 400, rien n’est écrit', async () => {
    expect((await patch({ nom: 'x'.repeat(101) })).status).toBe(400)
    expect(prismaMock.playlist.update).not.toHaveBeenCalled()
  })

  it('description démesurée → 400', async () => {
    expect((await patch({ description: 'x'.repeat(5001) })).status).toBe(400)
  })

  it('types invalides → 400 (plus de 500 sur nom: 42)', async () => {
    expect((await patch({ nom: 42 })).status).toBe(400)
  })

  it('corps valide → 200, nom nettoyé, description vide → null', async () => {
    const res = await patch({ nom: '  Louanges  ', description: '' })
    expect(res.status).toBe(200)
    expect(prismaMock.playlist.update.mock.calls[0][0].data).toEqual({ nom: 'Louanges', description: null })
  })

  it('playlist d’un autre utilisateur → 403', async () => {
    prismaMock.playlist.findUnique.mockResolvedValue({ id_playlist: 3, id_utilisateur: 6 })
    expect((await patch({ nom: 'X' })).status).toBe(403)
  })
})

describe('SEC-15 — notifications : tableau d’ids borné', () => {
  it('plus de 100 ids → 400, aucune écriture', async () => {
    const ids = Array.from({ length: 101 }, (_, i) => i + 1)
    expect((await markRead(send('/api/notifications', 'PATCH', { ids }))).status).toBe(400)
    expect((await deleteNotifications(send('/api/notifications', 'DELETE', { ids }))).status).toBe(400)
    expect(prismaMock.notification.updateMany).not.toHaveBeenCalled()
    expect(prismaMock.notification.deleteMany).not.toHaveBeenCalled()
  })

  it('ids non entiers → 400', async () => {
    expect((await markRead(send('/api/notifications', 'PATCH', { ids: ['1; DROP', 2] }))).status).toBe(400)
  })

  it('ids valides → limités à l’utilisateur de la session', async () => {
    const res = await markRead(send('/api/notifications', 'PATCH', { ids: [1, 2] }))
    expect(res.status).toBe(200)
    expect(prismaMock.notification.updateMany.mock.calls[0][0].where).toEqual({ id_notification: { in: [1, 2] }, id_utilisateur: 5 })
  })

  it('« tout marquer » reste possible', async () => {
    expect((await markRead(send('/api/notifications', 'PATCH', { tout_marquer: true }))).status).toBe(200)
  })
})

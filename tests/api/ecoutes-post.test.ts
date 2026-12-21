import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: { ecoute: { findFirst: vi.fn(), create: vi.fn() } },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))

import { POST as recordListen } from '@/app/api/ecoutes/route'

const ctx = { params: Promise.resolve({}) }
const post = (body: unknown) =>
  recordListen(
    new NextRequest('http://localhost/api/ecoutes', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    }),
    ctx
  )

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'n', email: 'n@n.fr' } })
})

describe('BUG-02 — enregistrement d’une écoute', () => {
  it('visiteur non connecté → 401 (le lecteur n’appelle pas l’API dans ce cas)', async () => {
    getServerSession.mockResolvedValue(null)
    expect((await post({ id_chanson: 3 })).status).toBe(401)
    expect(prismaMock.ecoute.create).not.toHaveBeenCalled()
  })

  it('enregistre l’écoute au nom de la session (id_utilisateur du corps ignoré) → 201', async () => {
    prismaMock.ecoute.findFirst.mockResolvedValue(null)
    prismaMock.ecoute.create.mockResolvedValue({ id_ecoute: 1, date_ecoute: new Date() })
    const res = await post({ id_chanson: 3, id_utilisateur: 99 })
    expect(res.status).toBe(201)
    expect(prismaMock.ecoute.create.mock.calls[0][0].data).toEqual({ id_utilisateur: 5, id_chanson: 3 })
  })

  it('même chanson relancée dans la fenêtre anti-doublon → pas de nouvelle ligne', async () => {
    prismaMock.ecoute.findFirst.mockResolvedValue({ id_ecoute: 8 })
    const res = await post({ id_chanson: 3 })
    expect(res.status).toBe(200)
    expect(prismaMock.ecoute.create).not.toHaveBeenCalled()
  })

  it('id_chanson invalide → 400', async () => {
    expect((await post({ id_chanson: 'abc' })).status).toBe(400)
  })
})

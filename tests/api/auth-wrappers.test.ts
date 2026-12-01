import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: { utilisateur: { findUnique: vi.fn() } },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))

import { withAuth, withAdmin } from '@/lib/auth-middleware'

const req = () => new NextRequest('http://localhost/api/x')
const ctx = { params: Promise.resolve({ id: '9' }) }
const session = (id: number, role: 'admin' | 'user') => ({ user: { id: String(id), role, name: 'n', email: 'n@n.fr' } })

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue(null)
})

describe('withAuth', () => {
  it('anonyme → 401 et le handler n’est pas appelé', async () => {
    const handler = vi.fn()
    const res = await withAuth(handler)(req(), ctx)
    expect(res.status).toBe(401)
    expect(handler).not.toHaveBeenCalled()
  })

  it('transmet (req, contexte de route, session) dans cet ordre', async () => {
    getServerSession.mockResolvedValue(session(4, 'user'))
    const handler = vi.fn(async () => NextResponse.json({ ok: true }))
    await withAuth<{ id: string }>(handler)(req(), ctx)
    const [, context, authSession] = handler.mock.calls[0] as unknown[] as [unknown, typeof ctx, { userId: number }]
    expect(context).toBe(ctx)
    expect(authSession.userId).toBe(4)
  })

  it('refuse une session dont l’id n’est pas numérique', async () => {
    getServerSession.mockResolvedValue({ user: { id: 'abc', role: 'user' } })
    const res = await withAuth(vi.fn())(req(), ctx)
    expect(res.status).toBe(401)
  })
})

describe('withAdmin', () => {
  it('anonyme → 401', async () => {
    expect((await withAdmin(vi.fn())(req(), ctx)).status).toBe(401)
  })

  it('utilisateur simple → 403', async () => {
    getServerSession.mockResolvedValue(session(4, 'user'))
    prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'user' })
    const handler = vi.fn()
    expect((await withAdmin(handler)(req(), ctx)).status).toBe(403)
    expect(handler).not.toHaveBeenCalled()
  })

  it('admin (rôle relu en base) → handler appelé avec la session', async () => {
    getServerSession.mockResolvedValue(session(1, 'admin'))
    prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
    const handler = vi.fn(async () => NextResponse.json({ ok: true }))
    const res = await withAdmin(handler)(req(), ctx)
    expect(res.status).toBe(200)
    expect((handler.mock.calls[0] as unknown[])[2]).toMatchObject({ userId: 1 })
  })
})

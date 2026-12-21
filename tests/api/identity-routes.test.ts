import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    ecoute: { findMany: vi.fn() },
    commentaire: { create: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))

import { GET as listEcoutes } from '@/app/api/ecoutes/route'
import { POST as postCommentaire } from '@/app/api/commentaires/route'
import { GET as getStats } from '@/app/api/stats/route'

const ctx = { params: Promise.resolve({}) }
const session = (id: number, role: 'admin' | 'user') => ({ user: { id: String(id), role, name: 'n', email: 'n@n.fr' } })
const get = (url: string) => new NextRequest(`http://localhost${url}`)

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue(null)
})

describe('SEC-06 — GET /api/ecoutes', () => {
  it('anonyme → 401', async () => {
    expect((await listEcoutes(get('/api/ecoutes'), ctx)).status).toBe(401)
    expect(prismaMock.ecoute.findMany).not.toHaveBeenCalled()
  })

  it('filtre toujours sur l’utilisateur de la session, même si un autre id est demandé', async () => {
    getServerSession.mockResolvedValue(session(5, 'user'))
    prismaMock.ecoute.findMany.mockResolvedValue([])
    const res = await listEcoutes(get('/api/ecoutes?utilisateur_id=99'), ctx)
    expect(res.status).toBe(200)
    expect(prismaMock.ecoute.findMany.mock.calls[0][0].where.id_utilisateur).toBe(5)
  })

  it('limit > 100 → 400', async () => {
    getServerSession.mockResolvedValue(session(5, 'user'))
    expect((await listEcoutes(get('/api/ecoutes?limit=1000'), ctx)).status).toBe(400)
  })
})

describe('SEC-05 — POST /api/commentaires', () => {
  const post = (body: unknown) =>
    postCommentaire(
      new NextRequest('http://localhost/api/commentaires', {
        method: 'POST',
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
      }),
      ctx
    )

  it('anonyme → 401', async () => {
    expect((await post({ id_chanson: 1, contenu: 'Super' })).status).toBe(401)
  })

  it('l’auteur est celui de la session : un id_utilisateur du corps est ignoré', async () => {
    getServerSession.mockResolvedValue(session(5, 'user'))
    prismaMock.commentaire.create.mockResolvedValue({ id_commentaire: 1 })
    const res = await post({ id_chanson: 1, contenu: 'Super', id_utilisateur: 99 })
    expect(res.status).toBe(201)
    expect(prismaMock.commentaire.create.mock.calls[0][0].data.id_utilisateur).toBe(5)
  })
})

describe('SEC-11 — GET /api/stats', () => {
  it('anonyme → 401', async () => {
    expect((await getStats(get('/api/stats'), ctx)).status).toBe(401)
  })

  it('utilisateur simple → 403', async () => {
    getServerSession.mockResolvedValue(session(5, 'user'))
    prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'user' })
    expect((await getStats(get('/api/stats'), ctx)).status).toBe(403)
  })
})

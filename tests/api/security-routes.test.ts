import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, getToken, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  getToken: vi.fn(),
  prismaMock: {
    utilisateur: { create: vi.fn(), findUnique: vi.fn() },
    parametre: { findUnique: vi.fn(), update: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('next-auth/jwt', () => ({ getToken: (...args: unknown[]) => getToken(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/password', () => ({ hashPassword: async () => 'hashed' }))

import { POST as registerUser } from '@/app/api/utilisateurs/route'
import { PATCH as patchParametre } from '@/app/api/parametres/[cle]/route'
import { middleware } from '@/middleware'

const json = (url: string, method: string, body: unknown) =>
  new NextRequest(url, { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })

const sessionOf = (id: number, role: 'admin' | 'user') => ({ user: { id: String(id), role, name: 'x', email: 'x@x.fr' } })
const ctx = { params: Promise.resolve({ cle: 'site_nom' }) }

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue(null)
  getToken.mockResolvedValue(null)
})

describe('SEC-01 — inscription publique', () => {
  it('crée un compte « user » même si le client envoie role: admin', async () => {
    prismaMock.utilisateur.create.mockResolvedValue({ id_utilisateur: 5, nom: 'X', email: 'x@mail.com', role: 'user' })
    const res = await registerUser(
      json('http://localhost/api/utilisateurs', 'POST', {
        nom: 'Pirate',
        email: 'pirate@mail.com',
        motDePasse: 'Aaaa1111!',
        role: 'admin',
      })
    )
    expect(res.status).toBe(201)
    expect(prismaMock.utilisateur.create.mock.calls[0][0].data.role).toBe('user')
  })
})

describe('SEC-02 — PATCH /api/parametres/[cle]', () => {
  const patch = () => patchParametre(json('http://localhost/api/parametres/site_nom', 'PATCH', { valeur: 'x' }), ctx)

  it('anonyme → 401', async () => {
    expect((await patch()).status).toBe(401)
    expect(prismaMock.parametre.update).not.toHaveBeenCalled()
  })

  it('utilisateur simple → 403', async () => {
    getServerSession.mockResolvedValue(sessionOf(7, 'user'))
    prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'user' })
    expect((await patch()).status).toBe(403)
    expect(prismaMock.parametre.update).not.toHaveBeenCalled()
  })

  it('jeton « admin » périmé (rôle rétrogradé en base) → 403', async () => {
    getServerSession.mockResolvedValue(sessionOf(7, 'admin'))
    prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'user' })
    expect((await patch()).status).toBe(403)
  })
})

describe('SEC-04 — middleware', () => {
  const run = (path: string) => middleware(new NextRequest(`http://localhost${path}`))

  it('anonyme sur /admin → redirection 307 vers la connexion avec callbackUrl', async () => {
    const res = await run('/admin')
    expect(res.status).toBe(307)
    const location = new URL(res.headers.get('location')!)
    expect(location.pathname).toBe('/auth/login')
    expect(location.searchParams.get('callbackUrl')).toBe('/admin')
  })

  it.each(['/dashboard', '/settings', '/playlists/3', '/historique', '/bibliotheque', '/notifications', '/favorites'])(
    'anonyme sur %s → redirigé vers la connexion',
    async path => {
      const res = await run(path)
      expect(res.status).toBe(307)
      expect(new URL(res.headers.get('location')!).pathname).toBe('/auth/login')
    }
  )

  it('utilisateur simple sur /admin → renvoyé à l’accueil', async () => {
    getToken.mockResolvedValue({ role: 'user' })
    const res = await run('/admin/utilisateurs')
    expect(res.status).toBe(307)
    expect(new URL(res.headers.get('location')!).pathname).toBe('/')
  })

  it('admin sur /admin → accès autorisé', async () => {
    getToken.mockResolvedValue({ role: 'admin' })
    const res = await run('/admin')
    expect(res.headers.get('location')).toBeNull()
    expect(res.status).toBe(200)
  })
})

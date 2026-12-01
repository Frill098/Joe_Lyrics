import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, checkRateLimit, prismaMock, sendEmail } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  checkRateLimit: vi.fn(),
  sendEmail: vi.fn(),
  prismaMock: {
    utilisateur: { create: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn() },
    commentaire: { create: vi.fn() },
    ecoute: { findFirst: vi.fn(), create: vi.fn() },
    chanson: { findMany: vi.fn(), count: vi.fn() },
    album: { findMany: vi.fn(), count: vi.fn() },
    artiste: { findMany: vi.fn(), count: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/password', () => ({ hashPassword: async () => 'hashed' }))
vi.mock('@/lib/email', () => ({ sendEmail, passwordResetEmail: () => ({ subject: 's', html: 'h', text: 't' }) }))
vi.mock('@/lib/rate-limit', async importOriginal => ({
  ...(await importOriginal<typeof import('@/lib/rate-limit')>()),
  checkRateLimit: (...args: unknown[]) => checkRateLimit(...args),
}))

import { POST as register } from '@/app/api/utilisateurs/route'
import { POST as forgotPassword } from '@/app/api/auth/forgot-password/route'
import { POST as postCommentaire } from '@/app/api/commentaires/route'
import { POST as recordListen } from '@/app/api/ecoutes/route'
import { GET as search } from '@/app/api/search/route'
import { authorizeCredentials } from '@/lib/auth'

const ctx = { params: Promise.resolve({}) }
const json = (url: string, body: unknown) =>
  new NextRequest(`http://localhost${url}`, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.9' },
  })
const blocked = { allowed: false, retryAfterSeconds: 300 }
const allowed = { allowed: true, retryAfterSeconds: 0 }

beforeEach(() => {
  vi.clearAllMocks()
  checkRateLimit.mockResolvedValue(blocked)
  getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'n', email: 'n@n.fr' } })
})

describe('SEC-07 — 429 quand la limite est atteinte (et aucun effet de bord)', () => {
  it('inscription (par IP)', async () => {
    const res = await register(json('/api/utilisateurs', { nom: 'A', email: 'a@mail.com', motDePasse: 'Aaaa1111!' }))
    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('300')
    expect(prismaMock.utilisateur.create).not.toHaveBeenCalled()
    expect(checkRateLimit.mock.calls[0][1]).toBe('203.0.113.9')
  })

  it('mot de passe oublié : aucun email envoyé', async () => {
    const res = await forgotPassword(json('/api/auth/forgot-password', { email: 'a@mail.com' }))
    expect(res.status).toBe(429)
    expect(sendEmail).not.toHaveBeenCalled()
    expect(prismaMock.utilisateur.findFirst).not.toHaveBeenCalled()
  })

  it('mot de passe oublié : limite aussi par email (même si l’IP passe)', async () => {
    checkRateLimit.mockResolvedValueOnce(allowed).mockResolvedValueOnce(blocked)
    const res = await forgotPassword(json('/api/auth/forgot-password', { email: 'A@mail.com' }))
    expect(res.status).toBe(429)
    expect(checkRateLimit.mock.calls.map(c => c[1])).toEqual(['203.0.113.9', 'a@mail.com'])
  })

  it('commentaires (par utilisateur)', async () => {
    const res = await postCommentaire(json('/api/commentaires', { id_chanson: 1, contenu: 'Amen' }), ctx)
    expect(res.status).toBe(429)
    expect(prismaMock.commentaire.create).not.toHaveBeenCalled()
    expect(checkRateLimit.mock.calls[0][1]).toBe('5')
  })

  it('écoutes (par utilisateur)', async () => {
    const res = await recordListen(json('/api/ecoutes', { id_chanson: 1 }), ctx)
    expect(res.status).toBe(429)
    expect(prismaMock.ecoute.create).not.toHaveBeenCalled()
  })

  it('recherche (par IP)', async () => {
    const res = await search(new NextRequest('http://localhost/api/search?q=louange', { headers: { 'x-forwarded-for': '203.0.113.9' } }))
    expect(res.status).toBe(429)
    expect(prismaMock.chanson.findMany).not.toHaveBeenCalled()
  })

  it('connexion : message « Trop de tentatives », pas de lecture en base', async () => {
    await expect(
      authorizeCredentials({ email: 'a@mail.com', password: 'x' }, { 'x-forwarded-for': '203.0.113.9' })
    ).rejects.toThrow(/Trop de tentatives/)
    expect(prismaMock.utilisateur.findFirst).not.toHaveBeenCalled()
  })

  it('connexion : limite par IP puis par email normalisé', async () => {
    checkRateLimit.mockResolvedValue(allowed)
    prismaMock.utilisateur.findFirst.mockResolvedValue(null)
    await expect(
      authorizeCredentials({ email: '  A@Mail.com ', password: 'x' }, { 'x-forwarded-for': '203.0.113.9' })
    ).rejects.toThrow(/incorrect/)
    expect(checkRateLimit.mock.calls.map(c => c[1])).toEqual(['203.0.113.9', 'a@mail.com'])
  })
})

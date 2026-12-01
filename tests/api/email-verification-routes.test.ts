import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock, consume, sendVerification, checkRateLimit } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  consume: vi.fn(),
  sendVerification: vi.fn(),
  checkRateLimit: vi.fn(),
  prismaMock: {
    utilisateur: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/password', () => ({ hashPassword: async () => 'hashed', verifyPassword: async (p: string) => p === 'Bon-mdp1!' }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(), getChangedFields: () => ({ avant: {}, apres: {}, champs: [] }) }))
vi.mock('@/lib/email', async importOriginal => ({ ...(await importOriginal<typeof import('@/lib/email')>()), sendEmail: vi.fn() }))
vi.mock('@/lib/email-verification', () => ({
  consumeEmailVerificationToken: (...args: unknown[]) => consume(...args),
  sendVerificationEmail: (...args: unknown[]) => sendVerification(...args),
}))
vi.mock('@/lib/rate-limit', async importOriginal => ({
  ...(await importOriginal<typeof import('@/lib/rate-limit')>()),
  checkRateLimit: (...args: unknown[]) => checkRateLimit(...args),
}))

import { POST as verifyEmail } from '@/app/api/auth/verify-email/route'
import { POST as resendVerification } from '@/app/api/auth/resend-verification/route'
import { POST as register } from '@/app/api/utilisateurs/route'
import { PUT as updateUser } from '@/app/api/utilisateurs/[id]/route'

const json = (url: string, method: string, body: unknown) =>
  new NextRequest(`http://localhost${url}`, { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })
const user = { id_utilisateur: 5, nom: 'Awa', email: 'awa@mail.com', role: 'user', bio: null, photo_profil: null, date_inscription: new Date(), email_verifie_le: null }

beforeEach(() => {
  vi.clearAllMocks()
  checkRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0 })
  sendVerification.mockResolvedValue(undefined)
  getServerSession.mockResolvedValue(null)
})

describe('POST /api/auth/verify-email', () => {
  it('jeton valide → 200', async () => {
    consume.mockResolvedValue(5)
    expect((await verifyEmail(json('/api/auth/verify-email', 'POST', { token: 'x'.repeat(43) }))).status).toBe(200)
  })

  it('jeton invalide ou expiré → 400 avec un message clair', async () => {
    consume.mockResolvedValue(null)
    const res = await verifyEmail(json('/api/auth/verify-email', 'POST', { token: 'x'.repeat(43) }))
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/invalide ou a expiré/)
  })

  it('corps absent → 400 sans toucher la base', async () => {
    expect((await verifyEmail(json('/api/auth/verify-email', 'POST', {}))).status).toBe(400)
    expect(consume).not.toHaveBeenCalled()
  })
})

describe('POST /api/auth/resend-verification', () => {
  const resend = () => resendVerification(json('/api/auth/resend-verification', 'POST', {}), { params: Promise.resolve({}) })

  it('anonyme → 401', async () => {
    expect((await resend()).status).toBe(401)
  })

  it('renvoie le lien à l’adresse du compte (session), limité par utilisateur', async () => {
    getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'Awa', email: 'awa@mail.com' } })
    prismaMock.utilisateur.findUnique.mockResolvedValue(user)
    expect((await resend()).status).toBe(200)
    expect(sendVerification.mock.calls[0][1]).toMatchObject({ id_utilisateur: 5, email: 'awa@mail.com' })
    expect(checkRateLimit.mock.calls[0][1]).toBe('5')
  })

  it('adresse déjà confirmée → 200 sans email', async () => {
    getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'Awa', email: 'awa@mail.com' } })
    prismaMock.utilisateur.findUnique.mockResolvedValue({ ...user, email_verifie_le: new Date() })
    expect((await resend()).status).toBe(200)
    expect(sendVerification).not.toHaveBeenCalled()
  })

  it('limite atteinte → 429', async () => {
    getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'Awa', email: 'awa@mail.com' } })
    checkRateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 600 })
    expect((await resend()).status).toBe(429)
    expect(sendVerification).not.toHaveBeenCalled()
  })
})

describe('envoi du lien de confirmation', () => {
  it('à l’inscription', async () => {
    prismaMock.utilisateur.create.mockResolvedValue({ id_utilisateur: 9, nom: 'Jo', email: 'jo@mail.com', role: 'user' })
    const res = await register(json('/api/utilisateurs', 'POST', { nom: 'Jo', email: 'jo@mail.com', motDePasse: 'Aaaa1111!' }))
    expect(res.status).toBe(201)
    expect(sendVerification.mock.calls[0][1]).toMatchObject({ id_utilisateur: 9, email: 'jo@mail.com' })
  })

  it('un échec d’envoi ne bloque pas l’inscription', async () => {
    prismaMock.utilisateur.create.mockResolvedValue({ id_utilisateur: 9, nom: 'Jo', email: 'jo@mail.com', role: 'user' })
    sendVerification.mockRejectedValue(new Error('Resend en panne'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect((await register(json('/api/utilisateurs', 'POST', { nom: 'Jo', email: 'jo@mail.com', motDePasse: 'Aaaa1111!' }))).status).toBe(201)
  })

  it('au changement d’email : la nouvelle adresse redevient « non confirmée » et reçoit le lien', async () => {
    getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'Awa', email: 'awa@mail.com' } })
    prismaMock.utilisateur.findUnique.mockImplementation(async ({ select }: { select: Record<string, boolean> }) =>
      select.mot_de_passe ? { mot_de_passe: 'hash' } : user
    )
    prismaMock.utilisateur.update.mockResolvedValue({ ...user, email: 'nouvelle@mail.com' })
    const res = await updateUser(json('/api/utilisateurs/5', 'PUT', { email: 'nouvelle@mail.com', currentPassword: 'Bon-mdp1!' }), {
      params: Promise.resolve({ id: '5' }),
    })
    expect(res.status).toBe(200)
    expect(prismaMock.utilisateur.update.mock.calls[0][0].data).toMatchObject({ email: 'nouvelle@mail.com', email_verifie_le: null })
    expect(sendVerification.mock.calls[0][1]).toMatchObject({ email: 'nouvelle@mail.com' })
  })
})

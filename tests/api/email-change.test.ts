import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock, sendEmail } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  sendEmail: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn(), update: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(), getChangedFields: () => ({ avant: {}, apres: {}, champs: [] }) }))
vi.mock('@/lib/password', () => ({
  hashPassword: async () => 'hashed',
  verifyPassword: async (plain: string) => plain === 'Bon-mdp1!',
}))
vi.mock('@/lib/email', async importOriginal => ({
  ...(await importOriginal<typeof import('@/lib/email')>()),
  sendEmail: (...args: unknown[]) => sendEmail(...args),
}))

import { PUT as updateUser } from '@/app/api/utilisateurs/[id]/route'

const before = { id_utilisateur: 5, nom: 'Awa', email: 'ancienne@mail.com', role: 'user', bio: null, photo_profil: null, date_inscription: new Date() }
const put = (body: unknown) =>
  updateUser(
    new NextRequest('http://localhost/api/utilisateurs/5', { method: 'PUT', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
    { params: Promise.resolve({ id: '5' }) }
  )

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '5', role: 'user', name: 'Awa', email: 'ancienne@mail.com' } })
  prismaMock.utilisateur.findUnique.mockImplementation(async ({ select }: { select: Record<string, boolean> }) =>
    select.mot_de_passe ? { mot_de_passe: 'hash' } : before
  )
  prismaMock.utilisateur.update.mockResolvedValue({ ...before, email: 'nouvelle@mail.com' })
  sendEmail.mockResolvedValue(undefined)
})

describe('SEC-13 — changement d’email', () => {
  it('sans mot de passe actuel → 400, rien ne change', async () => {
    expect((await put({ email: 'nouvelle@mail.com' })).status).toBe(400)
    expect(prismaMock.utilisateur.update).not.toHaveBeenCalled()
  })

  it('mot de passe faux → 401, aucun email', async () => {
    expect((await put({ email: 'nouvelle@mail.com', currentPassword: 'faux' })).status).toBe(401)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('changement réussi → avertissement envoyé à l’ANCIENNE adresse', async () => {
    const res = await put({ email: 'nouvelle@mail.com', currentPassword: 'Bon-mdp1!' })
    expect(res.status).toBe(200)
    expect(sendEmail).toHaveBeenCalledTimes(1)
    const message = sendEmail.mock.calls[0][0]
    expect(message.to).toBe('ancienne@mail.com')
    expect(message.text).toContain('nouvelle@mail.com')
  })

  it('un échec d’envoi ne fait pas échouer la modification', async () => {
    sendEmail.mockRejectedValue(new Error('Resend 500'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect((await put({ email: 'nouvelle@mail.com', currentPassword: 'Bon-mdp1!' })).status).toBe(200)
  })

  it('modifier seulement le nom n’envoie rien', async () => {
    prismaMock.utilisateur.update.mockResolvedValue({ ...before, nom: 'Awa K.' })
    expect((await put({ nom: 'Awa K.' })).status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
  })
})

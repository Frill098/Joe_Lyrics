import { describe, it, expect, vi } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { transferAdminRole, assertNoOtherAdmin, SingleAdminError } from '@/lib/admin-rules'
import { hashResetToken, generateResetToken, consumePasswordResetToken, RESET_TOKEN_TTL_MS } from '@/lib/password-reset'
import { safeInternalPath } from '@/lib/safe-redirect'
import { apiErrorMessage } from '@/lib/api-client'
import { utilisateurSchema, passwordSchema } from '@/lib/validations'

/** Base « utilisateur » en mémoire, suffisante pour la règle un-seul-admin */
function fakeUserDb(initial: { id: number; role: 'admin' | 'user' }[]) {
  const users = new Map(initial.map(u => [u.id, { ...u }]))
  const utilisateur = {
    findUnique: vi.fn(async ({ where }: { where: { id_utilisateur: number } }) => {
      const u = users.get(where.id_utilisateur)
      return u ? { role: u.role } : null
    }),
    findFirst: vi.fn(async ({ where }: { where: { role: string; NOT?: { id_utilisateur: number } } }) => {
      const found = [...users.values()].find(u => u.role === where.role && u.id !== where.NOT?.id_utilisateur)
      return found ? { id_utilisateur: found.id } : null
    }),
    update: vi.fn(async ({ where, data }: { where: { id_utilisateur: number }; data: { role: 'admin' | 'user' } }) => {
      // Simule le trigger PostgreSQL : jamais deux admins
      if (data.role === 'admin' && [...users.values()].some(u => u.role === 'admin' && u.id !== where.id_utilisateur)) {
        throw new Error('Un seul administrateur est autorisé sur la plateforme')
      }
      users.get(where.id_utilisateur)!.role = data.role
    }),
  }
  const prisma = {
    utilisateur,
    $transaction: async (fn: (tx: unknown) => Promise<void>) => fn({ utilisateur }),
  } as unknown as PrismaClient
  return { prisma, users }
}

describe('règle « un seul administrateur »', () => {
  it('l’inscription publique ignore tout champ role', () => {
    const parsed = utilisateurSchema.parse({ nom: 'X', email: 'X@Mail.com ', motDePasse: 'Aaaa1111!', role: 'admin' })
    expect(parsed).not.toHaveProperty('role')
    expect(parsed.email).toBe('x@mail.com')
  })

  it('transfère le rôle : exactement un admin après l’opération', async () => {
    const { prisma, users } = fakeUserDb([{ id: 1, role: 'admin' }, { id: 2, role: 'user' }])
    await transferAdminRole(prisma, 1, 2)
    expect(users.get(1)!.role).toBe('user')
    expect(users.get(2)!.role).toBe('admin')
  })

  it('refuse un transfert demandé par un non-admin', async () => {
    const { prisma } = fakeUserDb([{ id: 1, role: 'admin' }, { id: 2, role: 'user' }, { id: 3, role: 'user' }])
    await expect(transferAdminRole(prisma, 2, 3)).rejects.toBeInstanceOf(SingleAdminError)
  })

  it('refuse un transfert vers soi-même', async () => {
    const { prisma } = fakeUserDb([{ id: 1, role: 'admin' }])
    await expect(transferAdminRole(prisma, 1, 1)).rejects.toBeInstanceOf(SingleAdminError)
  })

  it('assertNoOtherAdmin détecte un admin existant', async () => {
    const { prisma } = fakeUserDb([{ id: 1, role: 'admin' }])
    await expect(assertNoOtherAdmin(prisma)).rejects.toBeInstanceOf(SingleAdminError)
    await expect(assertNoOtherAdmin(prisma, 1)).resolves.toBeUndefined()
  })
})

describe('jeton de réinitialisation du mot de passe', () => {
  const makeDb = (record: { id: number; id_utilisateur: number; expires_at: Date; used_at: Date | null } | null) => {
    const updateMany = vi.fn(async () => ({ count: record && !record.used_at ? 1 : 0 }))
    const prisma = {
      passwordResetToken: { findUnique: vi.fn(async () => record), updateMany },
    } as unknown as PrismaClient
    return { prisma, updateMany }
  }

  it('génère des jetons aléatoires et ne stocke qu’un hash SHA-256', () => {
    const a = generateResetToken()
    expect(a).not.toBe(generateResetToken())
    expect(a.length).toBeGreaterThanOrEqual(43)
    expect(hashResetToken(a)).toMatch(/^[0-9a-f]{64}$/)
    expect(hashResetToken(a)).not.toContain(a)
  })

  it('accepte un jeton valide une seule fois', async () => {
    const now = new Date()
    const { prisma, updateMany } = makeDb({ id: 1, id_utilisateur: 7, expires_at: new Date(now.getTime() + RESET_TOKEN_TTL_MS), used_at: null })
    await expect(consumePasswordResetToken(prisma, 'tok', now)).resolves.toBe(7)
    expect(updateMany).toHaveBeenCalledWith({ where: { id: 1, used_at: null }, data: { used_at: now } })
  })

  it('refuse un jeton expiré, déjà utilisé ou inconnu', async () => {
    const now = new Date()
    expect(await consumePasswordResetToken(makeDb({ id: 1, id_utilisateur: 7, expires_at: new Date(now.getTime() - 1), used_at: null }).prisma, 't', now)).toBeNull()
    expect(await consumePasswordResetToken(makeDb({ id: 1, id_utilisateur: 7, expires_at: new Date(now.getTime() + 1000), used_at: now }).prisma, 't', now)).toBeNull()
    expect(await consumePasswordResetToken(makeDb(null).prisma, 't', now)).toBeNull()
  })
})

describe('redirection après connexion', () => {
  it('n’accepte que des chemins internes', () => {
    expect(safeInternalPath('/playlists')).toBe('/playlists')
    expect(safeInternalPath('https://evil.com')).toBe('/dashboard')
    expect(safeInternalPath('//evil.com')).toBe('/dashboard')
    expect(safeInternalPath('/\\evil.com')).toBe('/dashboard')
    expect(safeInternalPath(null)).toBe('/dashboard')
  })
})

describe('messages d’erreur API côté navigateur', () => {
  it('préfère l’erreur de champ, puis error, puis message', () => {
    expect(apiErrorMessage({ error: 'Données invalides', errors: { motDePasse: ['Une majuscule requise'] } })).toBe('Une majuscule requise')
    expect(apiErrorMessage({ error: 'Slug déjà utilisé' })).toBe('Slug déjà utilisé')
    expect(apiErrorMessage({ message: 'ok' })).toBe('ok')
    expect(apiErrorMessage(null)).toBeUndefined()
  })
})

describe('politique de mot de passe unique', () => {
  it('exige majuscule, minuscule, chiffre et caractère spécial', () => {
    expect(passwordSchema.safeParse('Aaaa1111!').success).toBe(true)
    expect(passwordSchema.safeParse('aaaa1111!').success).toBe(false)
    expect(passwordSchema.safeParse('Aaaa1111').success).toBe(false)
    expect(passwordSchema.safeParse('Aa1!').success).toBe(false)
  })
})

describe('SEC-18 — règle unique de mot de passe', () => {
  it('serveur et formulaires appliquent exactement les mêmes règles', async () => {
    const { passwordProblems } = await import('@/lib/password-rules')
    const samples = ['Aaaa1111!', 'aaaa1111!', 'Aaaa1111', 'Aa1!', 'AAAA1111!', 'Aaaaaaaa!', `Aa1!${'x'.repeat(130)}`, '']
    for (const sample of samples) {
      expect(passwordSchema.safeParse(sample).success).toBe(passwordProblems(sample).length === 0)
    }
  })

  it('le serveur renvoie le message de la règle non respectée', () => {
    const result = passwordSchema.safeParse('aaaa1111!')
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0].message).toMatch(/majuscule/)
  })
})

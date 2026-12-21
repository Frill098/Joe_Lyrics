import { describe, it, expect, vi } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { hashResetToken } from '@/lib/password-reset'
import {
  createEmailVerificationToken,
  consumeEmailVerificationToken,
  VERIFICATION_TOKEN_TTL_MS,
} from '@/lib/email-verification'

interface TokenRow { id: number; id_utilisateur: number; token_hash: string; expires_at: Date; used_at: Date | null }

/** Base en mémoire suffisante pour la mécanique de jeton */
function fakeDb() {
  const tokens: TokenRow[] = []
  const verified = new Map<number, Date>()
  let nextId = 1

  const emailVerificationToken = {
    deleteMany: vi.fn(async ({ where }: { where: { id_utilisateur: number; used_at: null } }) => {
      const before = tokens.length
      for (let i = tokens.length - 1; i >= 0; i--) {
        if (tokens[i].id_utilisateur === where.id_utilisateur && tokens[i].used_at === null) tokens.splice(i, 1)
      }
      return { count: before - tokens.length }
    }),
    create: vi.fn(async ({ data }: { data: Omit<TokenRow, 'id' | 'used_at'> }) => {
      const row = { ...data, id: nextId++, used_at: null }
      tokens.push(row)
      return row
    }),
    findUnique: vi.fn(async ({ where }: { where: { token_hash: string } }) => tokens.find(t => t.token_hash === where.token_hash) ?? null),
    updateMany: vi.fn(async ({ where, data }: { where: { id: number; used_at: null }; data: { used_at: Date } }) => {
      const row = tokens.find(t => t.id === where.id && t.used_at === null)
      if (!row) return { count: 0 }
      row.used_at = data.used_at
      return { count: 1 }
    }),
  }
  const utilisateur = {
    update: vi.fn(async ({ where, data }: { where: { id_utilisateur: number }; data: { email_verifie_le: Date } }) => {
      verified.set(where.id_utilisateur, data.email_verifie_le)
    }),
  }
  const tx = { emailVerificationToken, utilisateur }
  const prisma = {
    ...tx,
    $transaction: async (arg: unknown) =>
      typeof arg === 'function' ? (arg as (t: typeof tx) => Promise<unknown>)(tx) : Promise.all(arg as Promise<unknown>[]),
  } as unknown as PrismaClient
  return { prisma, tokens, verified }
}

describe('vérification d’email — jetons', () => {
  const now = new Date('2026-12-01T10:00:00Z')

  it('stocke seulement le hash SHA-256 et expire après 24 h', async () => {
    const { prisma, tokens } = fakeDb()
    const token = await createEmailVerificationToken(prisma, 5, now)
    expect(tokens).toHaveLength(1)
    expect(tokens[0].token_hash).toBe(hashResetToken(token))
    expect(tokens[0].token_hash).not.toContain(token)
    expect(tokens[0].expires_at.getTime() - now.getTime()).toBe(VERIFICATION_TOKEN_TTL_MS)
    expect(VERIFICATION_TOKEN_TTL_MS).toBe(24 * 60 * 60 * 1000)
  })

  it('un nouveau jeton invalide les précédents non utilisés', async () => {
    const { prisma, tokens } = fakeDb()
    const first = await createEmailVerificationToken(prisma, 5, now)
    await createEmailVerificationToken(prisma, 5, now)
    expect(tokens).toHaveLength(1)
    expect(await consumeEmailVerificationToken(prisma, first, now)).toBeNull()
  })

  it('un jeton valide confirme l’adresse, une seule fois', async () => {
    const { prisma, verified } = fakeDb()
    const token = await createEmailVerificationToken(prisma, 5, now)
    expect(await consumeEmailVerificationToken(prisma, token, now)).toBe(5)
    expect(verified.get(5)).toEqual(now)
    expect(await consumeEmailVerificationToken(prisma, token, now)).toBeNull()
  })

  it('un jeton expiré ou inconnu est refusé', async () => {
    const { prisma, verified } = fakeDb()
    const token = await createEmailVerificationToken(prisma, 5, now)
    const later = new Date(now.getTime() + VERIFICATION_TOKEN_TTL_MS + 1)
    expect(await consumeEmailVerificationToken(prisma, token, later)).toBeNull()
    expect(await consumeEmailVerificationToken(prisma, 'inconnu', now)).toBeNull()
    expect(verified.size).toBe(0)
  })
})

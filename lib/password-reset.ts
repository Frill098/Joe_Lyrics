import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import type { PrismaClient } from '@prisma/client'

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000 // 1 heure

/** Hache le jeton : seul le hash est stocké en base (une fuite de la base ne donne aucun lien valide) */
export function hashResetToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

/** Jeton aléatoire de 32 octets, encodé pour une URL */
export function generateResetToken(): string {
  return randomBytes(32).toString('base64url')
}

/**
 * Crée un jeton pour l'utilisateur et invalide les précédents.
 * @returns le jeton en clair (à envoyer par email, jamais stocké)
 */
export async function createPasswordResetToken(prisma: PrismaClient, userId: number, now = new Date()): Promise<string> {
  const token = generateResetToken()
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { id_utilisateur: userId, used_at: null } }),
    prisma.passwordResetToken.create({
      data: {
        id_utilisateur: userId,
        token_hash: hashResetToken(token),
        expires_at: new Date(now.getTime() + RESET_TOKEN_TTL_MS),
      },
    }),
  ])
  return token
}

/**
 * Consomme un jeton : vérifie qu'il existe, n'a pas expiré, n'a pas servi, puis le marque utilisé.
 * @returns l'id de l'utilisateur, ou null si le jeton est invalide
 */
export async function consumePasswordResetToken(prisma: PrismaClient, token: string, now = new Date()): Promise<number | null> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { token_hash: hashResetToken(token) },
    select: { id: true, id_utilisateur: true, expires_at: true, used_at: true },
  })
  if (!record || record.used_at || record.expires_at <= now) return null

  // Marquage conditionnel : deux requêtes simultanées ne peuvent pas utiliser le même jeton
  const { count } = await prisma.passwordResetToken.updateMany({
    where: { id: record.id, used_at: null },
    data: { used_at: now },
  })
  return count === 1 ? record.id_utilisateur : null
}

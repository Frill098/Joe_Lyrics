import 'server-only'
import type { PrismaClient } from '@prisma/client'
import { generateResetToken, hashResetToken } from '@/lib/password-reset'
import { sendEmail, emailVerificationEmail } from '@/lib/email'
import { getSiteUrl } from '@/lib/site-url'

/**
 * Confirmation de l'adresse email : même mécanique que le mot de passe oublié
 * (jeton aléatoire 32 octets, stocké haché, usage unique), valable 24 h.
 * Décision V1 : la connexion reste possible avant confirmation ; un bandeau la rappelle.
 */
export const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000

/** Crée un jeton et invalide les précédents non utilisés. @returns le jeton en clair (pour l'email) */
export async function createEmailVerificationToken(prisma: PrismaClient, userId: number, now = new Date()): Promise<string> {
  const token = generateResetToken()
  await prisma.$transaction([
    prisma.emailVerificationToken.deleteMany({ where: { id_utilisateur: userId, used_at: null } }),
    prisma.emailVerificationToken.create({
      data: {
        id_utilisateur: userId,
        token_hash: hashResetToken(token),
        expires_at: new Date(now.getTime() + VERIFICATION_TOKEN_TTL_MS),
      },
    }),
  ])
  return token
}

/**
 * Consomme un jeton et marque l'adresse comme confirmée.
 * @returns l'id de l'utilisateur, ou null si le jeton est invalide, expiré ou déjà utilisé
 */
export async function consumeEmailVerificationToken(prisma: PrismaClient, token: string, now = new Date()): Promise<number | null> {
  const record = await prisma.emailVerificationToken.findUnique({
    where: { token_hash: hashResetToken(token) },
    select: { id: true, id_utilisateur: true, expires_at: true, used_at: true },
  })
  if (!record || record.used_at || record.expires_at <= now) return null

  return prisma.$transaction(async tx => {
    // Marquage conditionnel : deux clics simultanés ne consomment le jeton qu'une fois
    const { count } = await tx.emailVerificationToken.updateMany({
      where: { id: record.id, used_at: null },
      data: { used_at: now },
    })
    if (count !== 1) return null
    await tx.utilisateur.update({
      where: { id_utilisateur: record.id_utilisateur },
      data: { email_verifie_le: now },
    })
    return record.id_utilisateur
  })
}

/** Crée un jeton et envoie le lien de confirmation à l'adresse indiquée */
export async function sendVerificationEmail(prisma: PrismaClient, user: { id_utilisateur: number; nom: string; email: string }): Promise<void> {
  const token = await createEmailVerificationToken(prisma, user.id_utilisateur)
  const verifyUrl = `${getSiteUrl()}/auth/verify-email?token=${encodeURIComponent(token)}`
  await sendEmail({ to: user.email, ...emailVerificationEmail(user.nom, verifyUrl) })
}

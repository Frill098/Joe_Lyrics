import { Prisma, PrismaClient } from '@prisma/client'

/**
 * Règle métier : il ne peut exister qu'UN SEUL administrateur.
 *
 * Elle est appliquée à trois niveaux :
 *  1. l'inscription publique force toujours le rôle « user » ;
 *  2. l'API de mise à jour d'un utilisateur n'accepte pas de champ `role` ;
 *  3. le seul moyen de changer d'admin est `transferAdminRole` (transaction atomique),
 *     et un trigger PostgreSQL (migration `single_admin`) refuse tout second admin.
 */
export class SingleAdminError extends Error {
  constructor(message = 'Un seul administrateur est autorisé sur la plateforme') {
    super(message)
    this.name = 'SingleAdminError'
  }
}

type Db = PrismaClient | Prisma.TransactionClient

/** Nombre d'administrateurs actuellement en base */
export async function countAdmins(db: Db): Promise<number> {
  return db.utilisateur.count({ where: { role: 'admin' } })
}

/** Lève une erreur si un administrateur (autre que `exceptUserId`) existe déjà */
export async function assertNoOtherAdmin(db: Db, exceptUserId?: number): Promise<void> {
  const existing = await db.utilisateur.findFirst({
    where: {
      role: 'admin',
      ...(exceptUserId !== undefined ? { NOT: { id_utilisateur: exceptUserId } } : {}),
    },
    select: { id_utilisateur: true },
  })
  if (existing) throw new SingleAdminError()
}

/**
 * Transfère le rôle d'administrateur de `fromUserId` vers `toUserId`.
 * L'ancien admin redevient utilisateur dans la même transaction :
 * il y a toujours exactement un administrateur.
 */
export async function transferAdminRole(
  prisma: PrismaClient,
  fromUserId: number,
  toUserId: number
): Promise<void> {
  if (fromUserId === toUserId) {
    throw new SingleAdminError('Vous êtes déjà l’administrateur')
  }

  await prisma.$transaction(async (tx) => {
    const [from, to] = await Promise.all([
      tx.utilisateur.findUnique({ where: { id_utilisateur: fromUserId }, select: { role: true } }),
      tx.utilisateur.findUnique({ where: { id_utilisateur: toUserId }, select: { role: true } }),
    ])

    if (from?.role !== 'admin') throw new SingleAdminError('Seul l’administrateur actuel peut transférer son rôle')
    if (!to) throw new SingleAdminError('Utilisateur destinataire introuvable')

    // Ordre important pour le trigger : rétrograder d'abord, promouvoir ensuite
    await tx.utilisateur.update({ where: { id_utilisateur: fromUserId }, data: { role: 'user' } })
    await tx.utilisateur.update({ where: { id_utilisateur: toUserId }, data: { role: 'admin' } })
  })
}

/** Erreur PostgreSQL levée par le trigger `un_seul_admin` */
export function isSingleAdminDbError(error: unknown): boolean {
  return error instanceof Error && error.message.includes('Un seul administrateur')
}

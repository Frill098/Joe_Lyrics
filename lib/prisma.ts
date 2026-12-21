import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Client Prisma unique.
 *
 * Les URL viennent du schéma (DB-01) : DATABASE_URL pour l'application (pooler) et
 * DIRECT_URL pour les migrations. Surcharger `datasources` ici contournerait `directUrl`
 * et casserait les migrations, d'où l'absence de toute sélection d'URL dans ce fichier.
 *
 * En développement, le client est conservé sur l'objet global : sans cela, le rechargement
 * à chaud ouvrirait une connexion de plus à chaque modification de fichier.
 */
export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma

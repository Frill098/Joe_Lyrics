import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// En production, utiliser le pooler (DATABASE_URL_POOLER)
// En développement, utiliser la connexion directe (DATABASE_URL)
export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  datasources: {
    db: {
      // Repli sur DATABASE_URL si le pooler n'est pas configuré
      url: process.env.NODE_ENV === 'production'
        ? (process.env.DATABASE_URL_POOLER || process.env.DATABASE_URL)
        : process.env.DATABASE_URL
    }
  }
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma

// Crée un compte UTILISATEUR de test (jamais d'admin : voir scripts/create-admin.ts).
// Usage : TEST_USER_PASSWORD=... npx tsx scripts/seed-test-users.ts
// Refuse de s'exécuter en production.
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Script de test interdit en production.')
    process.exit(1)
  }

  const password = process.env.TEST_USER_PASSWORD
  if (!password) {
    console.error('Définissez TEST_USER_PASSWORD avant de lancer ce script.')
    process.exit(1)
  }

  const user = await prisma.utilisateur.upsert({
    where: { email: 'user@joelyrics.test' },
    update: {},
    create: {
      nom: 'Utilisateur Test',
      email: 'user@joelyrics.test',
      mot_de_passe: await bcrypt.hash(password, 12),
      role: 'user',
    },
  })

  console.log(`Utilisateur de test prêt : ${user.email}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

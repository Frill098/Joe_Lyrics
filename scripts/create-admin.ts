// Crée l'UNIQUE administrateur de la plateforme.
// Usage : ADMIN_EMAIL=... ADMIN_PASSWORD=... ADMIN_NOM=... npx tsx scripts/create-admin.ts
//
// Règle métier : un seul admin. Le script refuse de s'exécuter si un admin existe déjà.
// Pour changer d'admin, l'admin actuel utilise « Transférer le rôle admin » dans l'interface.

import { config } from 'dotenv'
import prisma from '../lib/prisma'
import { hashPassword } from '../lib/password'
import { passwordSchema } from '../lib/validations'
import { countAdmins } from '../lib/admin-rules'

config()

async function createAdmin() {
  // Créer l'admin de production est légitime (c'est le seul moyen) mais doit être volontaire
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PRODUCTION_ADMIN !== 'yes') {
    console.error('NODE_ENV=production : définissez ALLOW_PRODUCTION_ADMIN=yes pour confirmer la création de l\'admin de production.')
    process.exit(1)
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  const nom = process.env.ADMIN_NOM?.trim() || 'Administrateur'

  if (!email || !password) {
    console.error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis (variables d\'environnement).')
    process.exit(1)
  }

  const passwordCheck = passwordSchema.safeParse(password)
  if (!passwordCheck.success) {
    console.error('Mot de passe trop faible :', passwordCheck.error.issues.map(i => i.message).join(', '))
    process.exit(1)
  }

  try {
    if ((await countAdmins(prisma)) > 0) {
      console.error('Un administrateur existe déjà : un seul admin est autorisé.')
      process.exit(1)
    }

    const existing = await prisma.utilisateur.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id_utilisateur: true },
    })

    const admin = existing
      ? await prisma.utilisateur.update({
          where: { id_utilisateur: existing.id_utilisateur },
          data: { role: 'admin' },
        })
      : await prisma.utilisateur.create({
          data: { nom, email, mot_de_passe: await hashPassword(password), role: 'admin' },
        })

    console.log(`Administrateur prêt : ${admin.email} (id ${admin.id_utilisateur})`)
  } catch (error) {
    console.error('Erreur lors de la création de l\'admin :', error instanceof Error ? error.message : error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

createAdmin()

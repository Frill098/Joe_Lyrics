import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Création des utilisateurs de test...')

  // Hacher les mots de passe
  const userPassword = await bcrypt.hash('user123', 10)
  const adminPassword = await bcrypt.hash('admin123', 10)

  // Créer un utilisateur normal
  const user = await prisma.utilisateur.upsert({
    where: { email: 'user@joelyrics.com' },
    update: {},
    create: {
      nom: 'Utilisateur Test',
      email: 'user@joelyrics.com',
      mot_de_passe: userPassword,
      role: 'user'
    }
  })

  console.log('✅ Utilisateur créé:', {
    email: 'user@joelyrics.com',
    password: 'user123',
    role: 'user'
  })

  // Créer un administrateur
  const admin = await prisma.utilisateur.upsert({
    where: { email: 'admin@joelyrics.com' },
    update: {},
    create: {
      nom: 'Administrateur',
      email: 'admin@joelyrics.com',
      mot_de_passe: adminPassword,
      role: 'admin'
    }
  })

  console.log('✅ Administrateur créé:', {
    email: 'admin@joelyrics.com',
    password: 'admin123',
    role: 'admin'
  })

  console.log('\n📋 IDENTIFIANTS DE TEST')
  console.log('========================')
  console.log('\n👤 COMPTE UTILISATEUR:')
  console.log('Email: user@joelyrics.com')
  console.log('Mot de passe: user123')
  console.log('\n👨‍💼 COMPTE ADMINISTRATEUR:')
  console.log('Email: admin@joelyrics.com')
  console.log('Mot de passe: admin123')
  console.log('\n========================\n')
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

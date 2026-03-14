// Script pour créer un utilisateur admin
// Usage: npx tsx scripts/create-admin.ts

import { config } from 'dotenv'
import prisma from '../lib/prisma'
import { hashPassword } from '../lib/password'

config()

async function createAdmin() {
  console.log('🔐 Création d\'un utilisateur admin...\n')
  
  const adminData = {
    nom: 'Admin',
    email: 'admin@joellyrics.com',
    password: 'Admin123!',
    role: 'admin' as const
  }
  
  try {
    // Vérifier si l'admin existe déjà
    const existingAdmin = await prisma.utilisateur.findUnique({
      where: { email: adminData.email }
    })
    
    if (existingAdmin) {
      console.log('✅ L\'utilisateur admin existe déjà')
      console.log(`   Email: ${adminData.email}`)
      console.log(`   ID: ${existingAdmin.id_utilisateur}`)
      return
    }
    
    // Hasher le mot de passe
    const hashedPassword = await hashPassword(adminData.password)
    
    // Créer l'admin
    const admin = await prisma.utilisateur.create({
      data: {
        nom: adminData.nom,
        email: adminData.email,
        mot_de_passe: hashedPassword,
        role: adminData.role
      }
    })
    
    console.log('✅ Utilisateur admin créé avec succès!\n')
    console.log('📋 Informations de connexion:')
    console.log('=' .repeat(50))
    console.log(`Email:        ${adminData.email}`)
    console.log(`Mot de passe: ${adminData.password}`)
    console.log(`Role:         ${adminData.role}`)
    console.log(`ID:           ${admin.id_utilisateur}`)
    console.log('=' .repeat(50))
    console.log('\n⚠️  IMPORTANT: Changez ce mot de passe en production!')
    
  } catch (error: any) {
    console.error('❌ Erreur lors de la création de l\'admin:', error.message)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

createAdmin()

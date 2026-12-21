// Script de vérification de la configuration
// Usage: npm run check:config

import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface CheckResult {
  name: string
  status: 'success' | 'warning' | 'error'
  message: string
}

const results: CheckResult[] = []

function addResult(name: string, status: CheckResult['status'], message: string) {
  results.push({ name, status, message })
}

async function checkEnvironmentVariables() {
  console.log('🔍 Vérification des variables d\'environnement...')

  if (process.env.DATABASE_URL) {
    addResult('DATABASE_URL', 'success', 'Configurée')
  } else {
    addResult('DATABASE_URL', 'error', 'Manquante dans .env')
  }

  // DB-01 : les migrations Prisma passent par la connexion directe, le pooler ne les supporte pas
  if (process.env.DIRECT_URL) {
    addResult('DIRECT_URL', 'success', 'Configurée')
  } else {
    addResult('DIRECT_URL', 'error', 'Manquante dans .env (migrations Prisma)')
  }
}

async function checkDatabaseConnection() {
  console.log('🔍 Vérification de la connexion à la base de données...')

  try {
    await prisma.$connect()
    addResult('Connexion DB', 'success', 'Connecté à PostgreSQL')
  } catch (error: any) {
    addResult('Connexion DB', 'error', `Échec: ${error.message}`)
  }
}

async function checkDatabaseData() {
  console.log('🔍 Vérification des données...')

  try {
    const artisteCount = await prisma.artiste.count()
    const albumCount = await prisma.album.count()
    const chansonCount = await prisma.chanson.count()
    const utilisateurCount = await prisma.utilisateur.count()

    if (artisteCount > 0) {
      addResult('Données Artistes', 'success', `${artisteCount} artiste(s) trouvé(s)`)
    } else {
      addResult('Données Artistes', 'warning', 'Aucun artiste. Exécutez: npm run db:seed')
    }

    if (albumCount > 0) {
      addResult('Données Albums', 'success', `${albumCount} album(s) trouvé(s)`)
    } else {
      addResult('Données Albums', 'warning', 'Aucun album')
    }

    if (chansonCount > 0) {
      addResult('Données Chansons', 'success', `${chansonCount} chanson(s) trouvée(s)`)
    } else {
      addResult('Données Chansons', 'warning', 'Aucune chanson')
    }

    if (utilisateurCount > 0) {
      addResult('Données Utilisateurs', 'success', `${utilisateurCount} utilisateur(s) trouvé(s)`)
    } else {
      addResult('Données Utilisateurs', 'warning', 'Aucun utilisateur')
    }
  } catch (error: any) {
    addResult('Données', 'error', `Erreur: ${error.message}`)
  }
}

async function checkFileStructure() {
  console.log('🔍 Vérification de la structure des fichiers...')

  const requiredFiles = [
    'prisma/schema.prisma',
    'lib/prisma.ts',
    'lib/api-response.ts',
    'lib/api-utils.ts',
    'types/index.ts',
    'app/api/artistes/route.ts',
    'app/api/albums/route.ts',
    'app/api/chansons/route.ts',
    'app/api/utilisateurs/route.ts',
    'app/api/articles/route.ts',
    'app/api/commentaires/route.ts',
    'app/api/favoris/route.ts',
    'app/api/abonnements/route.ts',
    'app/api/ecoutes/route.ts',
    'app/api/stats/route.ts',
    'app/api/evenements/route.ts'
  ]

  let allFilesExist = true

  for (const file of requiredFiles) {
    if (!fs.existsSync(file)) {
      addResult(`Fichier ${file}`, 'error', 'Manquant')
      allFilesExist = false
    }
  }

  if (allFilesExist) {
    addResult('Structure fichiers', 'success', 'Tous les fichiers requis sont présents')
  }
}

async function checkNodeModules() {
  console.log('🔍 Vérification des dépendances...')

  if (fs.existsSync('node_modules')) {
    addResult('node_modules', 'success', 'Dépendances installées')
  } else {
    addResult('node_modules', 'error', 'Exécutez: npm install')
  }

  // Vérifier Prisma Client
  try {
    require('@prisma/client')
    addResult('Prisma Client', 'success', 'Généré')
  } catch {
    addResult('Prisma Client', 'error', 'Exécutez: npx prisma generate')
  }
}

function printResults() {
  console.log('\n' + '='.repeat(70))
  console.log('📊 RÉSULTATS DE LA VÉRIFICATION')
  console.log('='.repeat(70) + '\n')

  const successCount = results.filter(r => r.status === 'success').length
  const warningCount = results.filter(r => r.status === 'warning').length
  const errorCount = results.filter(r => r.status === 'error').length

  results.forEach(result => {
    let icon = '✅'
    if (result.status === 'warning') icon = '⚠️ '
    if (result.status === 'error') icon = '❌'

    console.log(`${icon} ${result.name.padEnd(30)} ${result.message}`)
  })

  console.log('\n' + '='.repeat(70))
  console.log(`✅ Succès: ${successCount}`)
  console.log(`⚠️  Avertissements: ${warningCount}`)
  console.log(`❌ Erreurs: ${errorCount}`)
  console.log('='.repeat(70) + '\n')

  if (errorCount === 0 && warningCount === 0) {
    console.log('🎉 Configuration parfaite ! Vous pouvez démarrer le serveur.')
    console.log('   Commande: npm run dev\n')
  } else if (errorCount === 0) {
    console.log('✅ Configuration fonctionnelle avec quelques avertissements.')
    console.log('   Vous pouvez démarrer le serveur: npm run dev\n')
  } else {
    console.log('❌ Des erreurs doivent être corrigées avant de démarrer.\n')
    console.log('Actions recommandées:')
    if (results.some(r => r.name === 'node_modules' && r.status === 'error')) {
      console.log('   1. npm install')
    }
    if (results.some(r => r.name === 'Prisma Client' && r.status === 'error')) {
      console.log('   2. npx prisma generate')
    }
    if (results.some(r => r.name === 'DATABASE_URL' && r.status === 'error')) {
      console.log('   3. Configurer .env avec DATABASE_URL')
    }
    if (results.some(r => r.name.includes('Données') && r.status === 'warning')) {
      console.log('   4. npm run db:seed (optionnel)')
    }
    console.log()
  }
}

async function main() {
  console.log('🔧 Vérification de la configuration du backend\n')

  await checkNodeModules()
  await checkEnvironmentVariables()
  await checkFileStructure()
  await checkDatabaseConnection()
  await checkDatabaseData()

  printResults()

  await prisma.$disconnect()
  process.exit(results.some(r => r.status === 'error') ? 1 : 0)
}

main().catch(console.error)

// Script pour vérifier l'état de la configuration complète
// Usage: npx tsx scripts/check-setup-status.ts

import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'
import { config } from 'dotenv'

config()

const prisma = new PrismaClient()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const supabase = createClient(supabaseUrl, supabaseServiceKey)

interface CheckResult {
  name: string
  status: 'success' | 'warning' | 'error'
  message: string
  details?: string[]
}

const results: CheckResult[] = []

// ============================================================================
// VÉRIFICATIONS
// ============================================================================

async function checkEnvVariables(): Promise<CheckResult> {
  const required = [
    'DATABASE_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'NEXTAUTH_URL',
    'NEXTAUTH_SECRET'
  ]

  const missing = required.filter(key => !process.env[key])

  if (missing.length === 0) {
    return {
      name: 'Variables d\'environnement',
      status: 'success',
      message: 'Toutes les variables requises sont définies'
    }
  }

  return {
    name: 'Variables d\'environnement',
    status: 'error',
    message: `${missing.length} variable(s) manquante(s)`,
    details: missing
  }
}

async function checkDatabaseConnection(): Promise<CheckResult> {
  try {
    await prisma.$connect()
    await prisma.$disconnect()
    
    return {
      name: 'Connexion base de données',
      status: 'success',
      message: 'Connexion PostgreSQL réussie'
    }
  } catch (error: any) {
    return {
      name: 'Connexion base de données',
      status: 'error',
      message: 'Impossible de se connecter à la base de données',
      details: [error.message]
    }
  }
}

async function checkDatabaseTables(): Promise<CheckResult> {
  try {
    const tables = [
      { name: 'artiste', query: () => prisma.artiste.count() },
      { name: 'album', query: () => prisma.album.count() },
      { name: 'chanson', query: () => prisma.chanson.count() },
      { name: 'utilisateur', query: () => prisma.utilisateur.count() },
      { name: 'commentaire', query: () => prisma.commentaire.count() },
      { name: 'favori', query: () => prisma.favori.count() },
      { name: 'abonnement', query: () => prisma.abonnement.count() },
      { name: 'article', query: () => prisma.article.count() },
      { name: 'evenement', query: () => prisma.evenement.count() },
      { name: 'playlist', query: () => prisma.playlist.count() },
      { name: 'ecoute', query: () => prisma.ecoute.count() }
    ]

    const counts: string[] = []
    let hasData = false

    for (const table of tables) {
      try {
        const count = await table.query()
        counts.push(`${table.name}: ${count}`)
        if (count > 0) hasData = true
      } catch (error) {
        return {
          name: 'Tables de la base de données',
          status: 'error',
          message: `Table "${table.name}" non trouvée ou inaccessible`,
          details: ['Exécutez: npm run db:migrate']
        }
      }
    }

    return {
      name: 'Tables de la base de données',
      status: hasData ? 'success' : 'warning',
      message: hasData 
        ? 'Toutes les tables existent et contiennent des données'
        : 'Toutes les tables existent mais sont vides',
      details: hasData ? undefined : ['Exécutez: npm run db:seed']
    }
  } catch (error: any) {
    return {
      name: 'Tables de la base de données',
      status: 'error',
      message: 'Erreur lors de la vérification des tables',
      details: [error.message, 'Exécutez: npm run db:migrate']
    }
  }
}

async function checkAdminUser(): Promise<CheckResult> {
  try {
    const adminCount = await prisma.utilisateur.count({
      where: { role: 'admin' }
    })

    if (adminCount > 0) {
      return {
        name: 'Utilisateur admin',
        status: 'success',
        message: `${adminCount} administrateur(s) trouvé(s)`
      }
    }

    return {
      name: 'Utilisateur admin',
      status: 'warning',
      message: 'Aucun administrateur trouvé',
      details: ['Exécutez: npm run create:admin']
    }
  } catch (error: any) {
    return {
      name: 'Utilisateur admin',
      status: 'error',
      message: 'Impossible de vérifier les utilisateurs',
      details: [error.message]
    }
  }
}

async function checkSupabaseConnection(): Promise<CheckResult> {
  try {
    const { data, error } = await supabase.storage.listBuckets()
    
    if (error) throw error

    return {
      name: 'Connexion Supabase',
      status: 'success',
      message: 'Connexion Supabase réussie'
    }
  } catch (error: any) {
    return {
      name: 'Connexion Supabase',
      status: 'error',
      message: 'Impossible de se connecter à Supabase',
      details: [error.message]
    }
  }
}

async function checkSupabaseBuckets(): Promise<CheckResult> {
  try {
    const requiredBuckets = [
      'lyrics',
      'covers',
      'photos',
      'affiches',
      'chanson-images',
      'article-images',
      'avatars'
    ]

    const { data: buckets, error } = await supabase.storage.listBuckets()
    
    if (error) throw error

    const existingBuckets = buckets.map(b => b.name)
    const missing = requiredBuckets.filter(b => !existingBuckets.includes(b))

    if (missing.length === 0) {
      return {
        name: 'Buckets Supabase Storage',
        status: 'success',
        message: `Tous les buckets requis sont créés (${requiredBuckets.length})`
      }
    }

    return {
      name: 'Buckets Supabase Storage',
      status: 'warning',
      message: `${missing.length} bucket(s) manquant(s)`,
      details: [...missing, 'Exécutez: npm run setup:supabase']
    }
  } catch (error: any) {
    return {
      name: 'Buckets Supabase Storage',
      status: 'error',
      message: 'Impossible de vérifier les buckets',
      details: [error.message]
    }
  }
}

async function checkSupabasePolicies(): Promise<CheckResult> {
  try {
    // Test simple : essayer de lister les fichiers dans un bucket
    const { data, error } = await supabase.storage
      .from('lyrics')
      .list('', { limit: 1 })

    if (error && error.message.includes('policy')) {
      return {
        name: 'Policies RLS Supabase',
        status: 'warning',
        message: 'Les policies RLS ne sont pas configurées',
        details: [
          'Configurez les policies dans Supabase SQL Editor',
          'Voir SETUP_GUIDE.md section 2.2'
        ]
      }
    }

    return {
      name: 'Policies RLS Supabase',
      status: 'success',
      message: 'Les policies RLS semblent configurées'
    }
  } catch (error: any) {
    return {
      name: 'Policies RLS Supabase',
      status: 'warning',
      message: 'Impossible de vérifier les policies',
      details: ['Vérifiez manuellement dans Supabase Dashboard']
    }
  }
}

// ============================================================================
// AFFICHAGE
// ============================================================================

function getStatusIcon(status: CheckResult['status']): string {
  switch (status) {
    case 'success': return '✅'
    case 'warning': return '⚠️'
    case 'error': return '❌'
  }
}

function printResult(result: CheckResult) {
  console.log(`\n${getStatusIcon(result.status)} ${result.name}`)
  console.log(`   ${result.message}`)
  
  if (result.details && result.details.length > 0) {
    result.details.forEach(detail => {
      console.log(`   → ${detail}`)
    })
  }
}

function printSummary() {
  const successCount = results.filter(r => r.status === 'success').length
  const warningCount = results.filter(r => r.status === 'warning').length
  const errorCount = results.filter(r => r.status === 'error').length

  console.log('\n' + '='.repeat(70))
  console.log('📊 RÉSUMÉ')
  console.log('='.repeat(70))
  console.log(`✅ Succès: ${successCount}`)
  console.log(`⚠️  Avertissements: ${warningCount}`)
  console.log(`❌ Erreurs: ${errorCount}`)
  console.log('='.repeat(70))

  if (errorCount === 0 && warningCount === 0) {
    console.log('\n🎉 Configuration complète ! Vous pouvez lancer l\'application.')
    console.log('   Exécutez: npm run dev')
  } else if (errorCount > 0) {
    console.log('\n⚠️  Des erreurs critiques doivent être corrigées.')
    console.log('   Consultez SETUP_GUIDE.md pour plus d\'informations.')
  } else {
    console.log('\n⚠️  Configuration fonctionnelle mais incomplète.')
    console.log('   Consultez les avertissements ci-dessus.')
  }
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  console.log('🔍 Vérification de la configuration JoeLyrics\n')
  console.log('='.repeat(70))

  // Exécuter toutes les vérifications
  results.push(await checkEnvVariables())
  results.push(await checkDatabaseConnection())
  results.push(await checkDatabaseTables())
  results.push(await checkAdminUser())
  results.push(await checkSupabaseConnection())
  results.push(await checkSupabaseBuckets())
  results.push(await checkSupabasePolicies())

  // Afficher les résultats
  results.forEach(printResult)

  // Afficher le résumé
  printSummary()

  console.log('\n📚 Pour plus d\'informations, consultez SETUP_GUIDE.md\n')
}

main()
  .catch(error => {
    console.error('❌ Erreur fatale:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

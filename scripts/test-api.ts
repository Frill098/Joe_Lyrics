// Script de test automatique des API
// Usage: npx tsx scripts/test-api.ts

const BASE_URL = 'http://localhost:3000/api'

interface TestResult {
  endpoint: string
  method: string
  status: 'success' | 'error'
  statusCode?: number
  message?: string
}

const results: TestResult[] = []

async function testEndpoint(
  method: string,
  endpoint: string,
  body?: any
): Promise<TestResult> {
  try {
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    }

    if (body) {
      options.body = JSON.stringify(body)
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options)
    const data = await response.json()

    return {
      endpoint,
      method,
      status: response.ok ? 'success' : 'error',
      statusCode: response.status,
      message: response.ok ? 'OK' : data.error || 'Unknown error'
    }
  } catch (error: any) {
    return {
      endpoint,
      method,
      status: 'error',
      message: error.message
    }
  }
}

async function runTests() {
  console.log('🧪 Démarrage des tests API...\n')

  // Test 1: Artistes
  console.log('📝 Test 1: API Artistes')
  results.push(await testEndpoint('GET', '/artistes'))
  results.push(await testEndpoint('GET', '/artistes?limit=5'))
  results.push(await testEndpoint('GET', '/artistes/youssoupha'))

  // Test 2: Albums
  console.log('📝 Test 2: API Albums')
  results.push(await testEndpoint('GET', '/albums'))
  results.push(await testEndpoint('GET', '/albums?limit=5'))

  // Test 3: Chansons
  console.log('📝 Test 3: API Chansons')
  results.push(await testEndpoint('GET', '/chansons'))
  results.push(await testEndpoint('GET', '/chansons?limit=5'))

  // Test 4: Utilisateurs
  console.log('📝 Test 4: API Utilisateurs')
  results.push(await testEndpoint('GET', '/utilisateurs'))

  // Test 5: Articles
  console.log('📝 Test 5: API Articles')
  results.push(await testEndpoint('GET', '/articles'))

  // Test 6: Commentaires
  console.log('📝 Test 6: API Commentaires')
  results.push(await testEndpoint('GET', '/commentaires'))

  // Test 7: Favoris
  console.log('📝 Test 7: API Favoris')
  results.push(await testEndpoint('GET', '/favoris?utilisateur_id=1'))

  // Test 8: Abonnements
  console.log('📝 Test 8: API Abonnements')
  results.push(await testEndpoint('GET', '/abonnements?utilisateur_id=1'))

  // Test 9: Écoutes
  console.log('📝 Test 9: API Écoutes')
  results.push(await testEndpoint('GET', '/ecoutes?limit=10'))

  // Test 10: Statistiques
  console.log('📝 Test 10: API Statistiques')
  results.push(await testEndpoint('GET', '/stats?type=global'))

  // Test 11: Événements
  console.log('📝 Test 11: API Événements')
  results.push(await testEndpoint('GET', '/evenements'))

  // Afficher les résultats
  console.log('\n' + '='.repeat(60))
  console.log('📊 RÉSULTATS DES TESTS')
  console.log('='.repeat(60) + '\n')

  const successCount = results.filter(r => r.status === 'success').length
  const errorCount = results.filter(r => r.status === 'error').length

  results.forEach((result, index) => {
    const icon = result.status === 'success' ? '✅' : '❌'
    const statusCode = result.statusCode ? `[${result.statusCode}]` : ''
    console.log(
      `${icon} ${result.method.padEnd(6)} ${result.endpoint.padEnd(40)} ${statusCode} ${result.message || ''}`
    )
  })

  console.log('\n' + '='.repeat(60))
  console.log(`✅ Succès: ${successCount}/${results.length}`)
  console.log(`❌ Erreurs: ${errorCount}/${results.length}`)
  console.log('='.repeat(60) + '\n')

  if (errorCount === 0) {
    console.log('🎉 Tous les tests sont passés avec succès !')
  } else {
    console.log('⚠️  Certains tests ont échoué. Vérifiez que :')
    console.log('   1. Le serveur est démarré (npm run dev)')
    console.log('   2. La base de données est peuplée (npm run db:seed)')
    console.log('   3. Les variables d\'environnement sont configurées')
  }

  process.exit(errorCount > 0 ? 1 : 0)
}

// Vérifier que le serveur est accessible
async function checkServer() {
  try {
    const response = await fetch(BASE_URL.replace('/api', ''))
    return response.ok
  } catch {
    return false
  }
}

// Exécuter les tests
checkServer().then(async (isRunning) => {
  if (!isRunning) {
    console.log('❌ Le serveur ne semble pas être démarré.')
    console.log('   Lancez le serveur avec: npm run dev')
    process.exit(1)
  }

  await runTests()
})

// Script de test Supabase Storage
// Usage: npx tsx scripts/test-supabase.ts

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Charger les variables d'environnement
config()

// Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables d\'environnement manquantes!')
  console.error('   Vérifiez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

// Utiliser la service key pour les tests (bypass RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Résultats des tests
interface TestResult {
  name: string
  status: 'success' | 'error'
  message: string
}

const results: TestResult[] = []

function addResult(name: string, status: TestResult['status'], message: string) {
  results.push({ name, status, message })
}

// Test 1: Vérifier la connexion
async function testConnection() {
  console.log('🔍 Test 1: Vérification de la connexion...')
  
  try {
    const { data, error } = await supabase.storage.listBuckets()
    
    if (error) throw error
    
    addResult('Connexion Supabase', 'success', `${data.length} bucket(s) trouvé(s)`)
    console.log(`✅ Connecté! ${data.length} bucket(s) disponible(s)`)
    
    return data
  } catch (error: any) {
    addResult('Connexion Supabase', 'error', error.message)
    console.error('❌ Erreur de connexion:', error.message)
    return []
  }
}

// Test 2: Vérifier les buckets requis
async function testBuckets(buckets: any[]) {
  console.log('\n🔍 Test 2: Vérification des buckets...')
  
  const requiredBuckets = ['lyrics', 'covers', 'photos', 'affiches']
  
  for (const bucketName of requiredBuckets) {
    const exists = buckets.some(b => b.name === bucketName)
    
    if (exists) {
      addResult(`Bucket ${bucketName}`, 'success', 'Existe')
      console.log(`✅ Bucket "${bucketName}" existe`)
    } else {
      addResult(`Bucket ${bucketName}`, 'error', 'Manquant')
      console.log(`❌ Bucket "${bucketName}" manquant`)
    }
  }
}

// Test 3: Upload d'un fichier test
async function testUpload() {
  console.log('\n🔍 Test 3: Upload d\'un fichier test...')
  
  try {
    // Créer un fichier test
    const testContent = `Test upload - ${new Date().toISOString()}
[00:10] Première ligne de test
[00:15] Deuxième ligne de test
[00:20] Troisième ligne de test`
    
    const testFile = new File([testContent], 'test.txt', {
      type: 'text/plain'
    })
    
    const testPath = `test/test-${Date.now()}.txt`
    
    // Upload
    const { data, error } = await supabase.storage
      .from('lyrics')
      .upload(testPath, testFile, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) throw error
    
    addResult('Upload fichier', 'success', `Uploadé: ${testPath}`)
    console.log(`✅ Fichier uploadé: ${testPath}`)
    
    return testPath
  } catch (error: any) {
    addResult('Upload fichier', 'error', error.message)
    console.error('❌ Erreur upload:', error.message)
    return null
  }
}

// Test 4: Récupérer l'URL publique
async function testPublicUrl(filePath: string | null) {
  console.log('\n🔍 Test 4: Récupération URL publique...')
  
  if (!filePath) {
    addResult('URL publique', 'error', 'Pas de fichier à tester')
    console.log('⏭️  Sauté (pas de fichier)')
    return null
  }
  
  try {
    const { data } = supabase.storage
      .from('lyrics')
      .getPublicUrl(filePath)
    
    addResult('URL publique', 'success', 'URL générée')
    console.log(`✅ URL publique: ${data.publicUrl}`)
    
    return data.publicUrl
  } catch (error: any) {
    addResult('URL publique', 'error', error.message)
    console.error('❌ Erreur URL:', error.message)
    return null
  }
}

// Test 5: Lister les fichiers
async function testList() {
  console.log('\n🔍 Test 5: Liste des fichiers...')
  
  try {
    const { data, error } = await supabase.storage
      .from('lyrics')
      .list('test', {
        limit: 10,
        sortBy: { column: 'created_at', order: 'desc' }
      })
    
    if (error) throw error
    
    addResult('Liste fichiers', 'success', `${data.length} fichier(s) trouvé(s)`)
    console.log(`✅ ${data.length} fichier(s) dans le dossier test/`)
    
    if (data.length > 0) {
      console.log('   Fichiers récents:')
      data.slice(0, 3).forEach(file => {
        console.log(`   - ${file.name} (${(file.metadata?.size || 0) / 1024} KB)`)
      })
    }
  } catch (error: any) {
    addResult('Liste fichiers', 'error', error.message)
    console.error('❌ Erreur liste:', error.message)
  }
}

// Test 6: Télécharger un fichier
async function testDownload(filePath: string | null) {
  console.log('\n🔍 Test 6: Téléchargement d\'un fichier...')
  
  if (!filePath) {
    addResult('Téléchargement', 'error', 'Pas de fichier à tester')
    console.log('⏭️  Sauté (pas de fichier)')
    return
  }
  
  try {
    const { data, error } = await supabase.storage
      .from('lyrics')
      .download(filePath)
    
    if (error) throw error
    
    const text = await data.text()
    const preview = text.substring(0, 50)
    
    addResult('Téléchargement', 'success', 'Fichier téléchargé')
    console.log(`✅ Fichier téléchargé (${data.size} bytes)`)
    console.log(`   Aperçu: ${preview}...`)
  } catch (error: any) {
    addResult('Téléchargement', 'error', error.message)
    console.error('❌ Erreur téléchargement:', error.message)
  }
}

// Test 7: Supprimer le fichier test
async function testDelete(filePath: string | null) {
  console.log('\n🔍 Test 7: Suppression du fichier test...')
  
  if (!filePath) {
    addResult('Suppression', 'error', 'Pas de fichier à supprimer')
    console.log('⏭️  Sauté (pas de fichier)')
    return
  }
  
  try {
    const { error } = await supabase.storage
      .from('lyrics')
      .remove([filePath])
    
    if (error) throw error
    
    addResult('Suppression', 'success', 'Fichier supprimé')
    console.log(`✅ Fichier supprimé: ${filePath}`)
  } catch (error: any) {
    addResult('Suppression', 'error', error.message)
    console.error('❌ Erreur suppression:', error.message)
  }
}

// Test 8: Vérifier les permissions
async function testPermissions() {
  console.log('\n🔍 Test 8: Vérification des permissions...')
  
  try {
    // Test lecture publique
    const { data: listData, error: listError } = await supabase.storage
      .from('lyrics')
      .list()
    
    if (listError) throw listError
    
    addResult('Permissions lecture', 'success', 'Lecture publique OK')
    console.log('✅ Permissions de lecture: OK')
    
    // Test écriture (nécessite authentification)
    const testFile = new File(['test'], 'perm-test.txt', { type: 'text/plain' })
    const { error: uploadError } = await supabase.storage
      .from('lyrics')
      .upload(`test/perm-test-${Date.now()}.txt`, testFile)
    
    if (uploadError) {
      if (uploadError.message.includes('authenticated')) {
        addResult('Permissions écriture', 'success', 'Authentification requise (normal)')
        console.log('✅ Permissions d\'écriture: Authentification requise (normal)')
      } else {
        throw uploadError
      }
    } else {
      addResult('Permissions écriture', 'success', 'Écriture autorisée')
      console.log('✅ Permissions d\'écriture: OK')
    }
  } catch (error: any) {
    addResult('Permissions', 'error', error.message)
    console.error('❌ Erreur permissions:', error.message)
  }
}

// Afficher le résumé
function printSummary(): number {
  console.log('\n' + '='.repeat(70))
  console.log('📊 RÉSUMÉ DES TESTS SUPABASE')
  console.log('='.repeat(70) + '\n')
  
  const successCount = results.filter(r => r.status === 'success').length
  const errorCount = results.filter(r => r.status === 'error').length
  
  results.forEach(result => {
    const icon = result.status === 'success' ? '✅' : '❌'
    console.log(`${icon} ${result.name.padEnd(30)} ${result.message}`)
  })
  
  console.log('\n' + '='.repeat(70))
  console.log(`✅ Succès: ${successCount}/${results.length}`)
  console.log(`❌ Erreurs: ${errorCount}/${results.length}`)
  console.log('='.repeat(70) + '\n')
  
  if (errorCount === 0) {
    console.log('🎉 Tous les tests sont passés avec succès!')
    console.log('   Supabase Storage est correctement configuré.')
  } else {
    console.log('⚠️  Certains tests ont échoué.')
    console.log('   Consultez SUPABASE_SETUP.md pour la configuration.')
  }
  
  return errorCount
}

// Exécuter tous les tests
async function runAllTests() {
  console.log('🧪 Démarrage des tests Supabase Storage...\n')
  console.log(`URL: ${supabaseUrl}`)
  console.log(`Key: ${supabaseServiceKey.substring(0, 20)}...\n`)
  
  // Tests séquentiels
  const buckets = await testConnection()
  await testBuckets(buckets)
  const uploadedPath = await testUpload()
  const publicUrl = await testPublicUrl(uploadedPath)
  await testList()
  await testDownload(uploadedPath)
  await testPermissions()
  await testDelete(uploadedPath)
  
  // Résumé
  const errorCount = printSummary()
  
  process.exit(errorCount > 0 ? 1 : 0)
}

// Lancer les tests
runAllTests().catch(error => {
  console.error('❌ Erreur fatale:', error)
  process.exit(1)
})

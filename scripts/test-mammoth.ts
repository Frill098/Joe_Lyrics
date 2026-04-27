/**
 * Script de test pour vérifier que Mammoth fonctionne correctement
 * Usage: npx tsx scripts/test-mammoth.ts
 */

import mammoth from 'mammoth'
import fs from 'fs'
import path from 'path'

async function testMammoth() {
  console.log('🧪 Test de Mammoth.js\n')
  
  // Test 1 : Vérifier que Mammoth est importé
  console.log('✅ Mammoth importé:', typeof mammoth)
  console.log('✅ extractRawText disponible:', typeof mammoth.extractRawText)
  
  // Test 2 : Créer un fichier DOCX minimal pour test
  console.log('\n📝 Création d\'un fichier DOCX de test...')
  
  // Note: Pour un vrai test, vous devriez avoir un fichier DOCX
  // Ici, nous testons juste que la fonction existe
  
  try {
    // Test avec un ArrayBuffer vide (devrait échouer proprement)
    const emptyBuffer = Buffer.from(new ArrayBuffer(0))
    console.log('\n🧪 Test avec Buffer vide...')
    
    try {
      const result = await mammoth.extractRawText({ buffer: emptyBuffer })
      console.log('❌ Devrait échouer avec un buffer vide')
    } catch (error: any) {
      console.log('✅ Erreur attendue:', error.message)
    }
    
    // Test avec un buffer invalide
    console.log('\n🧪 Test avec buffer invalide...')
    const invalidBuffer = Buffer.from(new ArrayBuffer(100))
    
    try {
      const result = await mammoth.extractRawText({ buffer: invalidBuffer })
      console.log('Résultat:', result.value)
      console.log('Messages:', result.messages)
    } catch (error: any) {
      console.log('✅ Erreur attendue pour buffer invalide:', error.message)
    }
    
    console.log('\n✅ Tests terminés')
    console.log('\n💡 Pour tester avec un vrai fichier DOCX:')
    console.log('   1. Placez un fichier test.docx dans le dossier scripts/')
    console.log('   2. Décommentez le code de test ci-dessous')
    
    /*
    // Test avec un vrai fichier DOCX
    const docxPath = path.join(__dirname, 'test.docx')
    if (fs.existsSync(docxPath)) {
      console.log('\n🧪 Test avec fichier réel:', docxPath)
      const fileBuffer = fs.readFileSync(docxPath)
      const result = await mammoth.extractRawText({ buffer: fileBuffer })
      console.log('✅ Texte extrait:', result.value.substring(0, 200))
      console.log('✅ Longueur:', result.value.length)
    }
    */
    
  } catch (error: any) {
    console.error('❌ Erreur:', error.message)
    console.error('Stack:', error.stack)
  }
}

testMammoth()

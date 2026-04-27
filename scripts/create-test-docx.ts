/**
 * Script pour créer un fichier DOCX de test
 * Usage: npx tsx scripts/create-test-docx.ts
 */

import fs from 'fs'
import path from 'path'

// Créer un fichier DOCX minimal valide
// Un fichier DOCX est un ZIP contenant des fichiers XML

const testContent = `[00:00] Première ligne de test
[00:05] Deuxième ligne de test
[00:10] Troisième ligne de test

[00:15] Refrain première ligne
[00:20] Refrain deuxième ligne

[00:25] Couplet 2 première ligne
[00:30] Couplet 2 deuxième ligne`

console.log('📝 Création d\'un fichier DOCX de test...\n')
console.log('Contenu du fichier:')
console.log('---')
console.log(testContent)
console.log('---\n')

// Pour créer un vrai DOCX, nous aurions besoin d'une bibliothèque comme docx
// Pour l'instant, créons un fichier TXT de test
const testFilePath = path.join(__dirname, 'test-paroles.txt')
fs.writeFileSync(testFilePath, testContent, 'utf-8')

console.log('✅ Fichier créé:', testFilePath)
console.log('\n💡 Pour créer un vrai fichier DOCX:')
console.log('   1. Ouvrir Microsoft Word')
console.log('   2. Copier le contenu ci-dessus')
console.log('   3. Coller dans Word')
console.log('   4. Enregistrer sous "test-paroles.docx" dans le dossier scripts/')
console.log('\n   Ou utiliser ce fichier TXT pour tester l\'upload de fichiers texte.')

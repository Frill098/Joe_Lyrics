// Script pour créer automatiquement les buckets Supabase
// Usage: npx tsx scripts/setup-supabase-buckets.ts

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Charger les variables d'environnement
config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables d\'environnement manquantes!')
  console.error('   Vérifiez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

// Utiliser la service role key pour les opérations admin
const supabase = createClient(supabaseUrl, supabaseServiceKey)

interface BucketConfig {
  name: string
  public: boolean
  fileSizeLimit: number
  allowedMimeTypes: string[]
}

const bucketsConfig: BucketConfig[] = [
  {
    name: 'lyrics',
    public: true,
    fileSizeLimit: 5242880, // 5MB
    allowedMimeTypes: ['text/plain', 'application/pdf']
  },
  {
    name: 'covers',
    public: true,
    fileSizeLimit: 2097152, // 2MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
  },
  {
    name: 'photos',
    public: true,
    fileSizeLimit: 2097152, // 2MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
  },
  {
    name: 'affiches',
    public: true,
    fileSizeLimit: 3145728, // 3MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
  },
  {
    name: 'chanson-images',
    public: true,
    fileSizeLimit: 2097152, // 2MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
  },
  {
    name: 'article-images',
    public: true,
    fileSizeLimit: 2097152, // 2MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
  },
  {
    name: 'avatars',
    public: true,
    fileSizeLimit: 2097152, // 2MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
  }
]

async function createBucket(config: BucketConfig) {
  console.log(`\n📦 Création du bucket "${config.name}"...`)
  
  try {
    // Vérifier si le bucket existe déjà
    const { data: existingBuckets } = await supabase.storage.listBuckets()
    const exists = existingBuckets?.some(b => b.name === config.name)
    
    if (exists) {
      console.log(`✅ Bucket "${config.name}" existe déjà`)
      return true
    }
    
    // Créer le bucket
    const { data, error } = await supabase.storage.createBucket(config.name, {
      public: config.public,
      fileSizeLimit: config.fileSizeLimit,
      allowedMimeTypes: config.allowedMimeTypes
    })
    
    if (error) throw error
    
    console.log(`✅ Bucket "${config.name}" créé avec succès`)
    console.log(`   - Public: ${config.public}`)
    console.log(`   - Taille max: ${(config.fileSizeLimit / 1024 / 1024).toFixed(1)}MB`)
    console.log(`   - Types: ${config.allowedMimeTypes.join(', ')}`)
    
    return true
  } catch (error: any) {
    console.error(`❌ Erreur création bucket "${config.name}":`, error.message)
    return false
  }
}

async function setupPolicies() {
  console.log('\n🔐 Configuration des policies RLS...')
  console.log('⚠️  Les policies doivent être créées manuellement via SQL Editor')
  console.log('   Consultez SUPABASE_SETUP.md pour les commandes SQL\n')
  
  console.log('SQL à exécuter dans Supabase SQL Editor:')
  console.log('=' .repeat(70))
  
  for (const bucket of bucketsConfig) {
    console.log(`
-- Policies pour ${bucket.name}
CREATE POLICY "Public read access for ${bucket.name}"
ON storage.objects FOR SELECT
USING (bucket_id = '${bucket.name}');

CREATE POLICY "Authenticated upload for ${bucket.name}"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = '${bucket.name}' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete for ${bucket.name}"
ON storage.objects FOR DELETE
USING (bucket_id = '${bucket.name}' AND auth.role() = 'authenticated');
`)
  }
  
  console.log('=' .repeat(70))
}

async function verifySetup() {
  console.log('\n🔍 Vérification de la configuration...')
  
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets()
    
    if (error) throw error
    
    console.log(`\n✅ ${buckets.length} bucket(s) trouvé(s):`)
    buckets.forEach(bucket => {
      console.log(`   - ${bucket.name} (${bucket.public ? 'public' : 'privé'})`)
    })
    
    return true
  } catch (error: any) {
    console.error('❌ Erreur vérification:', error.message)
    return false
  }
}

async function main() {
  console.log('🚀 Configuration des buckets Supabase Storage\n')
  console.log(`URL: ${supabaseUrl}`)
  console.log(`Service Key: ${supabaseServiceKey.substring(0, 20)}...\n`)
  
  let successCount = 0
  
  // Créer tous les buckets
  for (const config of bucketsConfig) {
    const success = await createBucket(config)
    if (success) successCount++
  }
  
  // Afficher les instructions pour les policies
  await setupPolicies()
  
  // Vérifier la configuration
  await verifySetup()
  
  // Résumé
  console.log('\n' + '='.repeat(70))
  console.log('📊 RÉSUMÉ')
  console.log('='.repeat(70))
  console.log(`✅ Buckets créés: ${successCount}/${bucketsConfig.length}`)
  console.log('\n⚠️  IMPORTANT: N\'oubliez pas de créer les policies RLS!')
  console.log('   1. Aller sur https://supabase.com')
  console.log('   2. Ouvrir votre projet')
  console.log('   3. Aller dans SQL Editor')
  console.log('   4. Copier/coller les commandes SQL ci-dessus')
  console.log('   5. Exécuter les commandes')
  console.log('\n🧪 Ensuite, testez avec: npm run test:supabase')
  console.log('='.repeat(70))
}

main().catch(error => {
  console.error('❌ Erreur fatale:', error)
  process.exit(1)
})

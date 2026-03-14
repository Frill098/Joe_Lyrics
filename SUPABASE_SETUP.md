# 🗄️ Configuration Supabase Storage

Guide complet pour configurer Supabase Storage pour les fichiers lyrics, images, etc.

---

## 📋 Prérequis

- Compte Supabase (gratuit)
- Projet Supabase créé
- Base de données PostgreSQL configurée

---

## 🚀 Étape 1: Créer les Buckets

### Via l'Interface Supabase

1. Aller sur [https://supabase.com](https://supabase.com)
2. Ouvrir votre projet
3. Aller dans **Storage** (menu gauche)
4. Cliquer sur **New bucket**

### Créer les 4 buckets suivants:

#### 1. Bucket `lyrics`
```
Name: lyrics
Public: ✅ Yes
File size limit: 5MB
Allowed MIME types: text/plain, application/pdf
```

#### 2. Bucket `covers`
```
Name: covers
Public: ✅ Yes
File size limit: 2MB
Allowed MIME types: image/jpeg, image/png, image/webp
```

#### 3. Bucket `photos`
```
Name: photos
Public: ✅ Yes
File size limit: 2MB
Allowed MIME types: image/jpeg, image/png, image/webp
```

#### 4. Bucket `affiches`
```
Name: affiches
Public: ✅ Yes
File size limit: 3MB
Allowed MIME types: image/jpeg, image/png, image/webp
```

---

## 🔐 Étape 2: Configurer les Policies

### Via SQL Editor

Aller dans **SQL Editor** et exécuter:

```sql
-- Policy pour le bucket lyrics
-- Lecture publique
CREATE POLICY "Public read access for lyrics"
ON storage.objects FOR SELECT
USING (bucket_id = 'lyrics');

-- Écriture pour utilisateurs authentifiés
CREATE POLICY "Authenticated upload for lyrics"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'lyrics' AND auth.role() = 'authenticated');

-- Suppression pour utilisateurs authentifiés
CREATE POLICY "Authenticated delete for lyrics"
ON storage.objects FOR DELETE
USING (bucket_id = 'lyrics' AND auth.role() = 'authenticated');

-- Répéter pour les autres buckets
-- Covers
CREATE POLICY "Public read access for covers"
ON storage.objects FOR SELECT
USING (bucket_id = 'covers');

CREATE POLICY "Authenticated upload for covers"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'covers' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete for covers"
ON storage.objects FOR DELETE
USING (bucket_id = 'covers' AND auth.role() = 'authenticated');

-- Photos
CREATE POLICY "Public read access for photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'photos');

CREATE POLICY "Authenticated upload for photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'photos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete for photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'photos' AND auth.role() = 'authenticated');

-- Affiches
CREATE POLICY "Public read access for affiches"
ON storage.objects FOR SELECT
USING (bucket_id = 'affiches');

CREATE POLICY "Authenticated upload for affiches"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'affiches' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated delete for affiches"
ON storage.objects FOR DELETE
USING (bucket_id = 'affiches' AND auth.role() = 'authenticated');
```

---

## 🔑 Étape 3: Récupérer les Credentials

### 1. URL du Projet
```
Settings → API → Project URL
Exemple: https://abcdefghijklmnop.supabase.co
```

### 2. Anon Key (Public)
```
Settings → API → Project API keys → anon public
Exemple: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Service Role Key (Privé - pour admin)
```
Settings → API → Project API keys → service_role
⚠️ NE JAMAIS exposer côté client !
```

---

## ⚙️ Étape 4: Configuration .env

Créer/modifier le fichier `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key-here"

# Pour les opérations admin (ne pas exposer côté client)
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"
```

---

## 🧪 Étape 5: Tester la Configuration

### Test 1: Upload via Interface

1. Aller dans **Storage → lyrics**
2. Cliquer sur **Upload file**
3. Uploader un fichier test.txt
4. Vérifier qu'il apparaît dans la liste

### Test 2: Upload via Code

Créer un fichier `test-upload.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function testUpload() {
  const testFile = new File(['Test content'], 'test.txt', {
    type: 'text/plain'
  })

  const { data, error } = await supabase.storage
    .from('lyrics')
    .upload('test/test.txt', testFile)

  if (error) {
    console.error('Erreur:', error)
  } else {
    console.log('Succès:', data)
  }
}

testUpload()
```

### Test 3: Accès Public

```bash
# Tester l'URL publique
https://your-project.supabase.co/storage/v1/object/public/lyrics/test/test.txt
```

---

## 📁 Structure des Dossiers Recommandée

### Bucket `lyrics`
```
lyrics/
├── chanson-slug-1/
│   ├── chanson-slug-1-timestamp.txt
│   └── chanson-slug-1-timestamp.pdf
├── chanson-slug-2/
│   └── chanson-slug-2-timestamp.txt
└── ...
```

### Bucket `covers`
```
covers/
├── album-slug-1.jpg
├── album-slug-2.png
└── ...
```

### Bucket `photos`
```
photos/
├── artiste-slug-1.jpg
├── artiste-slug-2.png
└── ...
```

### Bucket `affiches`
```
affiches/
├── evenement-1.jpg
├── evenement-2.png
└── ...
```

---

## 🔧 Fonctions Utilitaires

### Upload avec Gestion d'Erreurs

```typescript
export async function uploadFile(
  bucket: string,
  path: string,
  file: File
): Promise<{ url: string; path: string } | null> {
  try {
    // Upload
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    // Obtenir l'URL publique
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)

    return {
      url: urlData.publicUrl,
      path: path
    }
  } catch (error) {
    console.error('Erreur upload:', error)
    return null
  }
}
```

### Suppression

```typescript
export async function deleteFile(
  bucket: string,
  path: string
): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) throw error
    return true
  } catch (error) {
    console.error('Erreur suppression:', error)
    return false
  }
}
```

### Liste des Fichiers

```typescript
export async function listFiles(
  bucket: string,
  folder: string = ''
): Promise<any[]> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Erreur liste:', error)
    return []
  }
}
```

---

## 🚨 Sécurité

### Bonnes Pratiques

1. **Ne jamais exposer la Service Role Key côté client**
2. **Valider les fichiers côté serveur**
3. **Limiter les tailles de fichiers**
4. **Vérifier les types MIME**
5. **Utiliser des noms de fichiers uniques**
6. **Nettoyer les anciens fichiers**

### Validation Côté Serveur

```typescript
// Dans une API Route
export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File

  // Vérifier le type
  const allowedTypes = ['text/plain', 'application/pdf']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: 'Type de fichier non autorisé' },
      { status: 400 }
    )
  }

  // Vérifier la taille (5MB max)
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: 'Fichier trop volumineux' },
      { status: 400 }
    )
  }

  // Upload...
}
```

---

## 📊 Monitoring

### Vérifier l'Utilisation

1. Aller dans **Settings → Usage**
2. Vérifier:
   - Storage utilisé
   - Bande passante
   - Nombre de requêtes

### Limites du Plan Gratuit

- **Storage**: 1 GB
- **Bande passante**: 2 GB/mois
- **Requêtes**: Illimitées

---

## 🔄 Migration depuis un Autre Service

### Depuis AWS S3

```typescript
// Script de migration
import { S3 } from 'aws-sdk'
import { supabase } from './lib/supabase-storage'

async function migrateFromS3() {
  const s3 = new S3()
  const objects = await s3.listObjects({
    Bucket: 'old-bucket'
  }).promise()

  for (const obj of objects.Contents || []) {
    // Télécharger depuis S3
    const file = await s3.getObject({
      Bucket: 'old-bucket',
      Key: obj.Key!
    }).promise()

    // Upload vers Supabase
    await supabase.storage
      .from('lyrics')
      .upload(obj.Key!, file.Body as Buffer)
  }
}
```

---

## 🆘 Dépannage

### Erreur: "Bucket not found"
→ Vérifier que le bucket existe dans Supabase

### Erreur: "Permission denied"
→ Vérifier les policies RLS

### Erreur: "File too large"
→ Vérifier la limite de taille du bucket

### Erreur: "Invalid MIME type"
→ Vérifier les types autorisés

---

## 📚 Ressources

- [Documentation Supabase Storage](https://supabase.com/docs/guides/storage)
- [API Reference](https://supabase.com/docs/reference/javascript/storage)
- [Exemples](https://github.com/supabase/supabase/tree/master/examples)

---

**Configuration Supabase Storage terminée ! 🎉**

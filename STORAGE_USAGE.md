# 📦 Guide d'Utilisation - Supabase Storage

Guide rapide pour utiliser les fonctions de stockage dans votre application.

---

## 🚀 Quick Start

### 1. Tester la Configuration

```bash
# Tester Supabase Storage
npm run test:supabase
```

Ce script va :
- ✅ Vérifier la connexion
- ✅ Vérifier les buckets
- ✅ Tester l'upload
- ✅ Tester le téléchargement
- ✅ Tester la suppression

---

## 📝 Utilisation dans le Code

### Upload de Lyrics (Admin)

```tsx
import LyricsUploader from '@/components/admin/LyricsUploader'

// Dans votre page admin
<LyricsUploader
  chansonId={chanson.id_chanson}
  chansonSlug={chanson.slug}
  onUploadSuccess={() => {
    console.log('Lyrics uploadées!')
    // Recharger les données
  }}
/>
```

### Upload d'Images (Admin)

```tsx
import ImageUploader from '@/components/admin/ImageUploader'

// Pour une couverture d'album
<ImageUploader
  type="album"
  slug={album.slug}
  currentImageUrl={album.couverture}
  onUploadSuccess={(url, path) => {
    // Mettre à jour l'album avec la nouvelle URL
    updateAlbum({ couverture: url })
  }}
/>

// Pour une photo d'artiste
<ImageUploader
  type="artiste"
  slug={artiste.slug}
  currentImageUrl={artiste.photo}
  onUploadSuccess={(url, path) => {
    updateArtiste({ photo: url })
  }}
/>

// Pour une affiche d'événement
<ImageUploader
  type="event"
  slug={event.slug}
  currentImageUrl={event.affiche}
  onUploadSuccess={(url, path) => {
    updateEvent({ affiche: url })
  }}
/>
```

---

## 🔧 Fonctions Utilitaires

### Upload Générique

```typescript
import { uploadFile } from '@/lib/supabase-storage'

const result = await uploadFile(
  'lyrics',           // bucket
  'path/to/file.txt', // chemin
  file,               // File object
  {
    cacheControl: '3600',
    upsert: false
  }
)

if (result) {
  console.log('URL:', result.url)
  console.log('Path:', result.path)
}
```

### Upload Lyrics

```typescript
import { uploadLyricsFile } from '@/lib/supabase-storage'

const result = await uploadLyricsFile(file, 'chanson-slug')

if (result) {
  // Sauvegarder l'URL en DB
  await updateChanson({
    lyrics_file_url: result.url,
    lyrics_file_path: result.path
  })
}
```

### Upload Images

```typescript
import { 
  uploadAlbumCover,
  uploadArtistePhoto,
  uploadEventAffiche 
} from '@/lib/supabase-storage'

// Album
const cover = await uploadAlbumCover(file, 'album-slug')

// Artiste
const photo = await uploadArtistePhoto(file, 'artiste-slug')

// Événement
const affiche = await uploadEventAffiche(file, 'event-slug')
```

### Suppression

```typescript
import { deleteFile } from '@/lib/supabase-storage'

// Supprimer un fichier
await deleteFile('lyrics', 'path/to/file.txt')

// Supprimer plusieurs fichiers
await deleteFile('lyrics', [
  'path/to/file1.txt',
  'path/to/file2.txt'
])
```

### Liste des Fichiers

```typescript
import { listFiles } from '@/lib/supabase-storage'

const files = await listFiles('lyrics', 'chanson-slug', {
  limit: 10,
  sortBy: { column: 'created_at', order: 'desc' }
})

files.forEach(file => {
  console.log(file.name, file.metadata.size)
})
```

### URL Publique

```typescript
import { getPublicUrl } from '@/lib/supabase-storage'

const url = getPublicUrl('lyrics', 'path/to/file.txt')
console.log('URL publique:', url)
```

### Téléchargement

```typescript
import { downloadFile } from '@/lib/supabase-storage'

const blob = await downloadFile('lyrics', 'path/to/file.txt')

if (blob) {
  const text = await blob.text()
  console.log('Contenu:', text)
}
```

### Validation

```typescript
import { validateFile } from '@/lib/supabase-storage'

const validation = validateFile(file, 'lyrics')

if (!validation.valid) {
  console.error('Erreur:', validation.error)
} else {
  // Procéder à l'upload
}
```

---

## 🎨 Exemples Complets

### Page Admin - Upload Lyrics

```tsx
'use client'

import { useState } from 'react'
import LyricsUploader from '@/components/admin/LyricsUploader'

export default function AdminChansonPage({ chanson }) {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUploadSuccess = async () => {
    // Recharger les données
    setRefreshKey(prev => prev + 1)
    
    // Afficher notification
    alert('Lyrics uploadées avec succès!')
  }

  return (
    <div>
      <h1>{chanson.titre}</h1>
      
      <LyricsUploader
        key={refreshKey}
        chansonId={chanson.id_chanson}
        chansonSlug={chanson.slug}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  )
}
```

### Page Admin - Upload Image

```tsx
'use client'

import { useState } from 'react'
import ImageUploader from '@/components/admin/ImageUploader'

export default function AdminAlbumPage({ album }) {
  const [coverUrl, setCoverUrl] = useState(album.couverture)

  const handleUploadSuccess = async (url: string, path: string) => {
    // Mettre à jour en DB
    await fetch(`/api/albums/${album.slug}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ couverture: url })
    })

    // Mettre à jour l'état local
    setCoverUrl(url)
    
    alert('Couverture mise à jour!')
  }

  return (
    <div>
      <h1>{album.titre}</h1>
      
      <ImageUploader
        type="album"
        slug={album.slug}
        currentImageUrl={coverUrl}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  )
}
```

### API Route - Upload Direct

```typescript
// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { uploadFile } from '@/lib/supabase-storage'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const bucket = formData.get('bucket') as string
    const path = formData.get('path') as string

    if (!file || !bucket || !path) {
      return NextResponse.json(
        { error: 'Paramètres manquants' },
        { status: 400 }
      )
    }

    const result = await uploadFile(bucket, path, file)

    if (!result) {
      return NextResponse.json(
        { error: 'Échec de l\'upload' },
        { status: 500 }
      )
    }

    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}
```

---

## 🔐 Sécurité

### Validation Côté Client

```typescript
// Avant l'upload
const validation = validateFile(file, 'image')

if (!validation.valid) {
  alert(validation.error)
  return
}

// Procéder à l'upload
```

### Validation Côté Serveur

```typescript
// Dans une API Route
export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File

  // Vérifier le type
  const allowedTypes = ['image/jpeg', 'image/png']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: 'Type non autorisé' },
      { status: 400 }
    )
  }

  // Vérifier la taille
  if (file.size > 2 * 1024 * 1024) {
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

```typescript
import { supabase } from '@/lib/supabase-storage'

// Lister tous les buckets
const { data: buckets } = await supabase.storage.listBuckets()

for (const bucket of buckets) {
  console.log(`Bucket: ${bucket.name}`)
  
  // Lister les fichiers
  const { data: files } = await supabase.storage
    .from(bucket.name)
    .list()
  
  console.log(`  Fichiers: ${files.length}`)
}
```

---

## 🐛 Dépannage

### Erreur: "Bucket not found"
```typescript
// Vérifier que le bucket existe
const { data: buckets } = await supabase.storage.listBuckets()
console.log('Buckets disponibles:', buckets.map(b => b.name))
```

### Erreur: "Permission denied"
```typescript
// Vérifier les policies RLS dans Supabase
// Voir SUPABASE_SETUP.md pour la configuration
```

### Erreur: "File too large"
```typescript
// Vérifier la taille avant upload
if (file.size > MAX_FILE_SIZE.IMAGES) {
  console.error('Fichier trop volumineux')
}
```

---

## 📚 Ressources

- **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)** - Configuration complète
- **[lib/supabase-storage.ts](./lib/supabase-storage.ts)** - Code source
- **[Documentation Supabase](https://supabase.com/docs/guides/storage)** - Docs officielles

---

**Prêt à uploader ! 🚀**

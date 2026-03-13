# 🎵 Fonctionnalité Paroles Synchronisées

## Vue d'Ensemble

Système complet de gestion des paroles synchronisées avec timestamps pour synchronisation avec YouTube.

---

## 🎯 Fonctionnalités

### Pour l'Admin
1. **Upload de fichiers** (PDF/TXT)
2. **Parsing automatique** des timestamps
3. **Prévisualisation** des paroles parsées
4. **Stockage** dans Supabase Storage + PostgreSQL

### Pour les Utilisateurs
1. **Lecture synchronisée** avec YouTube
2. **Mise en surbrillance** de la ligne active
3. **Navigation** par clic sur les lignes
4. **Téléchargement** en 3 formats (LRC, TXT, JSON)

---

## 📁 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         ADMIN                                │
│                                                              │
│  1. Upload fichier (PDF/TXT)                                │
│  2. Supabase Storage ← fichier original                     │
│  3. Parser timestamps                                        │
│  4. PostgreSQL ← JSON des paroles                           │
└─────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      UTILISATEUR                             │
│                                                              │
│  1. ReactPlayer (YouTube)                                   │
│  2. Temps actuel de lecture                                 │
│  3. Comparaison avec timestamps                             │
│  4. Mise en surbrillance ligne active                       │
│  5. Téléchargement (LRC/TXT/JSON)                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Composants Créés

### Backend

#### 1. Parser de Lyrics (`lib/lyrics-parser.ts`)
```typescript
// Formats supportés
- LRC: [MM:SS] Texte
- SRT: Format sous-titres
- Plain Text: MM:SS Texte

// Fonctions principales
- parseLyrics(content): ParsedLyrics
- lyricsToJSON(parsed): string
- lyricsFromJSON(json): LyricLine[]
- getActiveLyricLine(lines, time): number
- generateLRCFile(lines): string
```

#### 2. Supabase Storage (`lib/supabase-storage.ts`)
```typescript
// Fonctions
- uploadLyricsFile(file, slug): Promise<{url, path}>
- deleteLyricsFile(path): Promise<boolean>
- getLyricsDownloadUrl(path): string

// Buckets
- lyrics (paroles)
- covers (couvertures)
- photos (artistes)
- affiches (événements)
```

#### 3. API Routes

**GET /api/lyrics/[chansonId]**
- Récupérer les paroles d'une chanson
- Retourne les lignes parsées + métadonnées

**POST /api/lyrics/upload**
- Upload et parser un fichier
- Paramètres: file, chanson_id, file_url, file_path
- Retourne: chanson mise à jour + aperçu

**GET /api/lyrics/download/[chansonId]?format=lrc|txt|json**
- Télécharger les paroles
- Formats: LRC, TXT, JSON

**DELETE /api/lyrics/[chansonId]**
- Supprimer les paroles d'une chanson

---

### Frontend

#### 1. LyricsUploader (Admin)
```tsx
<LyricsUploader
  chansonId={1}
  chansonSlug="ma-chanson"
  onUploadSuccess={() => console.log('Success!')}
/>
```

**Fonctionnalités:**
- Sélection de fichier (PDF/TXT)
- Validation (type, taille max 5MB)
- Upload vers Supabase
- Parsing automatique
- Prévisualisation

#### 2. LyricsPlayer (Utilisateur)
```tsx
<LyricsPlayer
  youtubeUrl="https://youtube.com/watch?v=xxx"
  lyrics={parsedLines}
  titre="Ma Chanson"
  artiste="Mon Artiste"
/>
```

**Fonctionnalités:**
- Lecteur YouTube intégré
- Synchronisation temps réel
- Mise en surbrillance ligne active
- Auto-scroll vers ligne active
- Navigation par clic
- Barre de progression

#### 3. LyricsDownloader (Utilisateur)
```tsx
<LyricsDownloader
  chansonId={1}
  chansonTitre="Ma Chanson"
  hasLyrics={true}
/>
```

**Fonctionnalités:**
- Téléchargement LRC (karaoke)
- Téléchargement TXT (simple)
- Téléchargement JSON (dev)

---

## 📝 Formats de Fichiers Supportés

### Format LRC (Recommandé)
```
[ti:Titre de la chanson]
[ar:Nom de l'artiste]

[00:12.00] Première ligne de paroles
[00:17.50] Deuxième ligne de paroles
[00:23.00] Troisième ligne de paroles
```

### Format SRT
```
1
00:00:12,000 --> 00:00:15,000
Première ligne de paroles

2
00:00:17,500 --> 00:00:20,000
Deuxième ligne de paroles
```

### Format Texte Simple
```
[00:12] Première ligne de paroles
[00:17] Deuxième ligne de paroles
[00:23] Troisième ligne de paroles

ou

00:12 Première ligne de paroles
00:17 Deuxième ligne de paroles
00:23 Troisième ligne de paroles
```

---

## 🚀 Utilisation

### 1. Configuration Supabase

```bash
# Créer les buckets dans Supabase
- lyrics (public)
- covers (public)
- photos (public)
- affiches (public)
```

```env
# Ajouter dans .env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 2. Installation des Dépendances

```bash
npm install react-player
```

### 3. Utilisation Admin

```tsx
import LyricsUploader from '@/components/admin/LyricsUploader'

export default function AdminPage() {
  return (
    <LyricsUploader
      chansonId={chanson.id_chanson}
      chansonSlug={chanson.slug}
      onUploadSuccess={() => {
        alert('Paroles uploadées avec succès!')
        // Recharger les données
      }}
    />
  )
}
```

### 4. Utilisation Utilisateur

```tsx
import LyricsPlayer from '@/components/shared/LyricsPlayer'
import LyricsDownloader from '@/components/shared/LyricsDownloader'
import { lyricsFromJSON } from '@/lib/lyrics-parser'

export default function ChansonPage({ chanson }) {
  const lyrics = chanson.lyrics_synchronises
    ? lyricsFromJSON(chanson.lyrics_synchronises)
    : []

  return (
    <div>
      <LyricsPlayer
        youtubeUrl={chanson.youtube_url}
        lyrics={lyrics}
        titre={chanson.titre}
        artiste={chanson.artiste.nom}
      />

      <LyricsDownloader
        chansonId={chanson.id_chanson}
        chansonTitre={chanson.titre}
        hasLyrics={lyrics.length > 0}
      />
    </div>
  )
}
```

---

## 🔄 Flux de Données

### Upload (Admin)
```
1. Admin sélectionne fichier (PDF/TXT)
   ↓
2. Validation (type, taille)
   ↓
3. Upload vers Supabase Storage
   ↓
4. Lecture du contenu
   ↓
5. Parsing des timestamps
   ↓
6. Conversion en JSON
   ↓
7. Sauvegarde dans PostgreSQL (chanson.lyrics_synchronises)
   ↓
8. Confirmation + Prévisualisation
```

### Lecture (Utilisateur)
```
1. Chargement de la chanson
   ↓
2. Parsing du JSON lyrics
   ↓
3. Affichage dans LyricsPlayer
   ↓
4. ReactPlayer démarre
   ↓
5. Mise à jour temps actuel (100ms)
   ↓
6. Comparaison avec timestamps
   ↓
7. Mise en surbrillance ligne active
   ↓
8. Auto-scroll vers ligne
```

### Téléchargement (Utilisateur)
```
1. Clic sur format (LRC/TXT/JSON)
   ↓
2. Requête API /api/lyrics/download/[id]?format=xxx
   ↓
3. Génération du fichier
   ↓
4. Téléchargement automatique
```

---

## 🎨 Personnalisation

### Styles de la Ligne Active
```css
/* Dans LyricsPlayer.tsx */
.lyric-line.active {
  background: #2563eb;
  color: white;
  font-weight: bold;
  transform: scale(1.05);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
```

### Vitesse de Scroll
```typescript
// Dans LyricsPlayer.tsx
activeElement.scrollIntoView({
  behavior: 'smooth', // ou 'auto' pour instantané
  block: 'center'     // ou 'start', 'end'
})
```

---

## 🧪 Tests

### Test Upload
```bash
# Créer un fichier test.txt
[00:10] Première ligne
[00:15] Deuxième ligne
[00:20] Troisième ligne

# Uploader via l'interface admin
# Vérifier la prévisualisation
```

### Test Lecture
```bash
# Ouvrir une chanson avec paroles
# Lancer la vidéo YouTube
# Vérifier la synchronisation
# Tester le clic sur les lignes
```

### Test Téléchargement
```bash
# Cliquer sur chaque format
# Vérifier le contenu des fichiers téléchargés
```

---

## 📊 Base de Données

### Schéma Existant
```prisma
model Chanson {
  id_chanson          Int     @id @default(autoincrement())
  titre               String
  slug                String  @unique
  youtube_url         String?
  lyrics_synchronises String? @db.Text // JSON des paroles
  // ...
}
```

### Format JSON Stocké
```json
[
  {
    "timestamp": 12.5,
    "time": "[00:12]",
    "text": "Première ligne de paroles"
  },
  {
    "timestamp": 17.8,
    "time": "[00:17]",
    "text": "Deuxième ligne de paroles"
  }
]
```

---

## 🔐 Sécurité

### Validation Fichiers
- Types acceptés: PDF, TXT
- Taille max: 5MB
- Validation côté client et serveur

### Permissions Supabase
```sql
-- Bucket lyrics: lecture publique, écriture authentifiée
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'lyrics');

CREATE POLICY "Authenticated upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'lyrics' AND auth.role() = 'authenticated');
```

---

## 🚧 Améliorations Futures

### Priorité Haute
- [ ] Éditeur de timestamps en ligne
- [ ] Synchronisation automatique (IA)
- [ ] Support audio MP3 (pas seulement YouTube)

### Priorité Moyenne
- [ ] Traduction des paroles
- [ ] Annotations utilisateurs
- [ ] Partage de timestamps

### Priorité Basse
- [ ] Mode karaoké plein écran
- [ ] Export vidéo avec paroles
- [ ] API publique de paroles

---

## 📞 Support

### Problèmes Courants

**Les paroles ne se synchronisent pas**
- Vérifier que les timestamps sont corrects
- Vérifier que youtube_url est valide
- Vérifier la console pour les erreurs

**L'upload échoue**
- Vérifier la configuration Supabase
- Vérifier les variables d'environnement
- Vérifier la taille du fichier (max 5MB)

**Le téléchargement ne fonctionne pas**
- Vérifier que la chanson a des paroles
- Vérifier les permissions du navigateur
- Essayer un autre format

---

**Fonctionnalité développée avec ❤️ pour une expérience musicale immersive**

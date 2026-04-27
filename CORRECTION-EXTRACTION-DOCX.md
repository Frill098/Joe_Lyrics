# ✅ Correction de l'Extraction DOCX dans l'Éditeur de Paroles

> Date : Avril 2026
> Commit : `7e56f02`
> Problème : Les fichiers DOCX affichaient du contenu brut (ZIP/XML) au lieu du texte extrait

---

## 🐛 PROBLÈME IDENTIFIÉ

### Symptôme
Lorsqu'un utilisateur uploadait un fichier `.docx` via l'éditeur de paroles, le contenu brut du fichier (format ZIP/XML) était affiché :

```
❌ AVANT : PK!߭��G[Content_Types].xml �(����N�0E�H�C�-J\X...
```

### Cause Racine
Dans `LyricsEditorDrawer.tsx`, la fonction `handleUploadFile` utilisait `file.text()` pour lire **tous** les types de fichiers, y compris les DOCX :

```typescript
// ❌ CODE PROBLÉMATIQUE
const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0]
  if (!file) return
  const text = await file.text()  // ← Ne fonctionne pas pour DOCX !
  setLyricsText(text)
  setMode('edit')
}
```

**Pourquoi ça ne marchait pas ?**
- Les fichiers DOCX sont des archives ZIP contenant du XML
- `file.text()` lit le contenu binaire brut comme du texte
- Résultat : caractères illisibles au lieu du texte extrait

---

## ✅ SOLUTION IMPLÉMENTÉE

### Logique de Traitement Conditionnelle

Le code détecte maintenant le type de fichier et applique le traitement approprié :

```typescript
// ✅ CODE CORRIGÉ
const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0]
  if (!file) return

  // Détecter si c'est un fichier DOCX
  const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                 file.name.endsWith('.docx')

  if (isDocx) {
    // Pour les DOCX : envoyer à l'API pour extraction avec Mammoth
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('chanson_id', chansonId.toString())
      formData.append('file_url', 'temp')
      formData.append('file_path', 'temp')

      const res = await fetch('/api/lyrics/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erreur lors de l\'extraction')
      }

      // Récupérer les paroles extraites
      await fetchLyrics()
      setMode('preview')
      toast.success(`Fichier DOCX "${file.name}" extrait et sauvegardé avec succès`)
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de l\'extraction du fichier DOCX')
    } finally {
      setSaving(false)
    }
  } else {
    // Pour les fichiers texte : lire directement
    const text = await file.text()
    setLyricsText(text)
    setMode('edit')
    toast.success(`Fichier "${file.name}" chargé — vérifiez avant de sauvegarder`)
  }
}
```

---

## 🔄 FLUX D'EXTRACTION DOCX

### Avant (Incorrect)
```
1. Utilisateur sélectionne fichier .docx
   ↓
2. file.text() lit le contenu binaire
   ↓
3. Affichage de caractères illisibles
   ❌ PK!߭��G[Content_Types].xml...
```

### Après (Correct)
```
1. Utilisateur sélectionne fichier .docx
   ↓
2. Détection du type DOCX
   ↓
3. Envoi à l'API via FormData
   ↓
4. API utilise Mammoth pour extraire le texte
   ↓
5. Parsing des paroles (LRC/TXT)
   ↓
6. Sauvegarde en base de données
   ↓
7. Rechargement et affichage de l'aperçu
   ✅ [00:00] Première ligne de la chanson
```

---

## 📋 DIFFÉRENCES DE TRAITEMENT

### Fichiers DOCX
- ✅ **Envoi à l'API** : Le fichier est envoyé via FormData
- ✅ **Extraction serveur** : Mammoth extrait le texte côté serveur
- ✅ **Sauvegarde automatique** : Les paroles sont sauvegardées immédiatement
- ✅ **Aperçu automatique** : Bascule vers l'onglet "Aperçu"
- ✅ **Pas d'édition manuelle** : Le texte extrait est directement utilisé

### Fichiers TXT/LRC
- ✅ **Lecture locale** : `file.text()` lit le contenu
- ✅ **Chargement dans l'éditeur** : Le texte est affiché dans le textarea
- ✅ **Édition possible** : L'utilisateur peut modifier avant de sauvegarder
- ✅ **Sauvegarde manuelle** : L'utilisateur clique sur "Sauvegarder"

---

## 🎯 AVANTAGES DE LA CORRECTION

### Pour les Utilisateurs
- ✅ **Extraction automatique** : Plus besoin de convertir manuellement
- ✅ **Gain de temps** : Upload direct depuis Word
- ✅ **Aperçu immédiat** : Vérification instantanée du résultat
- ✅ **Pas d'erreur** : Plus de caractères illisibles

### Pour les Développeurs
- ✅ **Séparation des responsabilités** : L'extraction est côté serveur
- ✅ **Réutilisation du code** : Utilise l'API existante
- ✅ **Gestion d'erreur** : Messages clairs en cas de problème
- ✅ **Maintenabilité** : Logique centralisée dans l'API

---

## 🧪 TESTS RECOMMANDÉS

### Test 1 : Upload DOCX Simple
1. Créer un fichier Word avec des paroles simples
2. Aller dans l'éditeur de paroles (admin)
3. Onglet "Importer" → Sélectionner le fichier DOCX
4. ✅ Vérifier que le texte est extrait correctement
5. ✅ Vérifier que l'aperçu s'affiche automatiquement

### Test 2 : Upload DOCX avec Timestamps
1. Créer un fichier Word avec format LRC :
   ```
   [00:00] Première ligne
   [00:05] Deuxième ligne
   ```
2. Uploader le fichier
3. ✅ Vérifier que les timestamps sont parsés
4. ✅ Vérifier la synchronisation avec le lecteur

### Test 3 : Upload TXT (Régression)
1. Créer un fichier .txt avec des paroles
2. Uploader le fichier
3. ✅ Vérifier que le texte s'affiche dans l'éditeur
4. ✅ Vérifier qu'on peut modifier avant de sauvegarder

### Test 4 : Gestion d'Erreur
1. Créer un fichier DOCX corrompu
2. Tenter l'upload
3. ✅ Vérifier le message d'erreur approprié

---

## 📊 FICHIERS MODIFIÉS

### 1. `components/admin/LyricsEditorDrawer.tsx`
**Modifications** :
- Ajout de la détection du type DOCX
- Traitement conditionnel selon le type de fichier
- Envoi à l'API pour les DOCX
- Lecture locale pour les TXT/LRC
- Gestion d'erreur améliorée
- Messages de succès appropriés

**Lignes modifiées** : ~43 insertions, ~4 suppressions

---

## 🔍 DÉTECTION DU TYPE DOCX

### Méthode 1 : Type MIME
```typescript
file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
```
- ✅ Fiable pour les fichiers uploadés via input file
- ✅ Standard officiel Microsoft

### Méthode 2 : Extension de Fichier
```typescript
file.name.endsWith('.docx')
```
- ✅ Fallback si le type MIME n'est pas détecté
- ✅ Compatible avec tous les navigateurs

### Combinaison (Recommandée)
```typescript
const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
               file.name.endsWith('.docx')
```
- ✅ Maximum de compatibilité
- ✅ Détection robuste

---

## 💡 AMÉLIORATIONS FUTURES

### Court Terme
- [ ] Indicateur de progression pour l'extraction DOCX
- [ ] Prévisualisation avant sauvegarde automatique
- [ ] Option pour éditer après extraction

### Moyen Terme
- [ ] Support du format .doc (ancien Word)
- [ ] Extraction de la mise en forme (gras, italique)
- [ ] Détection automatique des timestamps

### Long Terme
- [ ] Support des fichiers PDF
- [ ] OCR pour images de paroles
- [ ] Import depuis Google Docs

---

## 📚 RÉFÉRENCES

### API d'Upload
- **Fichier** : `app/api/lyrics/upload/route.ts`
- **Fonction** : `extractTextFromDocx(file: File)`
- **Bibliothèque** : Mammoth.js

### Parser de Paroles
- **Fichier** : `lib/lyrics-parser.ts`
- **Fonction** : `parseLyrics(content: string)`
- **Formats** : LRC, SRT, TXT

---

## ✅ RÉSULTAT FINAL

**Les fichiers DOCX sont maintenant correctement extraits** :
- ✅ Détection automatique du type de fichier
- ✅ Extraction serveur avec Mammoth
- ✅ Sauvegarde automatique en base de données
- ✅ Aperçu immédiat du résultat
- ✅ Gestion d'erreur robuste
- ✅ Messages de succès clairs

**Exemple de workflow** :
1. Utilisateur crée des paroles dans Word
2. Upload du fichier .docx via l'onglet "Importer"
3. Extraction automatique du texte par l'API
4. Sauvegarde en base de données
5. Affichage de l'aperçu avec les paroles formatées
6. Synchronisation avec le lecteur si timestamps présents

---

*Document généré par Kiro AI · Claude Sonnet 4.5*

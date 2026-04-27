# ✅ Support des Fichiers DOCX pour les Paroles

> Date : Avril 2026
> Fonctionnalité : Extraction automatique du texte des fichiers Word

---

## 🎯 PROBLÈME RÉSOLU

Lorsqu'un utilisateur uploadait un fichier `.docx` (Word), le contenu brut du fichier (format ZIP/XML) était affiché au lieu du texte extrait :

```
❌ AVANT : PK!߭��G[Content_Types].xml �(����N�0E�H�C�-J\X...
✅ APRÈS : [00:00] Première ligne de la chanson
```

---

## 🔧 SOLUTION IMPLÉMENTÉE

### 1. Installation de la bibliothèque Mammoth

```bash
npm install mammoth
```

**Mammoth** est une bibliothèque Node.js qui convertit les documents Word (.docx) en HTML ou texte brut.

### 2. Modification de l'API Upload

**Fichier** : `app/api/lyrics/upload/route.ts`

#### Ajout de l'import
```typescript
import mammoth from 'mammoth'
```

#### Fonction d'extraction
```typescript
// Fonction pour extraire le texte d'un fichier DOCX
async function extractTextFromDocx(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
  } catch (error) {
    console.error('Erreur extraction DOCX:', error)
    throw new Error('Impossible d\'extraire le texte du fichier DOCX')
  }
}
```

#### Validation des fichiers
```typescript
// Valider le fichier
const isTextFile = file.type === 'text/plain' || 
                   file.name.endsWith('.txt') || 
                   file.name.endsWith('.lrc')
const isDocxFile = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                   file.name.endsWith('.docx')

if (!isTextFile && !isDocxFile) {
  return apiError('Le fichier doit être au format .txt, .lrc ou .docx', 400)
}
```

#### Extraction conditionnelle
```typescript
// Lire le contenu du fichier
let content: string

if (isDocxFile) {
  // Extraire le texte du fichier DOCX
  content = await extractTextFromDocx(file)
} else {
  // Lire le fichier texte normalement
  content = await file.text()
}

// Parser les lyrics
const parsed = parseLyrics(content)
```

---

## 📋 FICHIERS MODIFIÉS (2)

1. ✅ `app/api/lyrics/upload/route.ts`
   - Ajout de l'import `mammoth`
   - Création de la fonction `extractTextFromDocx`
   - Mise à jour de la validation pour accepter `.docx`
   - Extraction conditionnelle selon le type de fichier

2. ✅ `components/admin/LyricsEditorDrawer.tsx`
   - Support `.docx` dans l'input file
   - Message informatif sur l'extraction automatique

---

## 🎨 FORMATS SUPPORTÉS

### 1. Format LRC (Karaoke)
```
[00:12.00] Première ligne
[00:15.50] Deuxième ligne
```
- ✅ Timestamps précis
- ✅ Synchronisation avec le lecteur
- ✅ Format standard karaoke

### 2. Format TXT (Texte brut)
```
[00:12] Première ligne
[00:15] Deuxième ligne
Ligne sans timestamp
```
- ✅ Timestamps optionnels
- ✅ Lignes sans timestamp supportées
- ✅ Format simple et flexible

### 3. Format DOCX (Word) **NOUVEAU**
```
Document Word avec:
- Mise en forme (gras, italique, etc.)
- Paragraphes
- Listes
- Tableaux (texte extrait)
```
- ✅ Extraction automatique du texte
- ✅ Suppression de la mise en forme
- ✅ Conservation des sauts de ligne
- ✅ Taille max : 1MB

---

## 🔄 FLUX D'EXTRACTION DOCX

```
1. Utilisateur upload fichier .docx
   ↓
2. API reçoit le fichier
   ↓
3. Détection du type MIME ou extension
   ↓
4. Conversion ArrayBuffer
   ↓
5. Mammoth extrait le texte brut
   ↓
6. Parser analyse le texte (LRC/TXT)
   ↓
7. Conversion en JSON
   ↓
8. Stockage en base de données
```

---

## 💡 AVANTAGES

### Pour les utilisateurs
- ✅ **Facilité** : Upload direct depuis Word
- ✅ **Pas de conversion** : Plus besoin de copier-coller
- ✅ **Gain de temps** : Un seul clic pour uploader
- ✅ **Flexibilité** : Plusieurs formats acceptés

### Pour les administrateurs
- ✅ **Automatisation** : Extraction automatique
- ✅ **Fiabilité** : Bibliothèque éprouvée (Mammoth)
- ✅ **Gestion d'erreur** : Messages clairs en cas de problème
- ✅ **Validation** : Vérification du type et de la taille

---

## 🧪 TESTS RECOMMANDÉS

### 1. Test d'upload DOCX simple
- [ ] Créer un fichier Word avec des paroles
- [ ] Uploader via l'interface admin
- [ ] Vérifier que le texte est correctement extrait
- [ ] Vérifier l'aperçu dans l'éditeur

### 2. Test avec mise en forme
- [ ] Créer un fichier Word avec gras, italique, couleurs
- [ ] Uploader le fichier
- [ ] Vérifier que seul le texte est extrait (sans mise en forme)

### 3. Test avec timestamps
- [ ] Créer un fichier Word avec format LRC
- [ ] Uploader le fichier
- [ ] Vérifier que les timestamps sont parsés correctement
- [ ] Tester la synchronisation avec le lecteur

### 4. Test de taille limite
- [ ] Créer un fichier Word > 1MB
- [ ] Tenter l'upload
- [ ] Vérifier le message d'erreur

### 5. Test de format invalide
- [ ] Tenter d'uploader un fichier .pdf ou .doc (ancien format)
- [ ] Vérifier le message d'erreur

---

## 🐛 GESTION D'ERREUR

### Erreurs possibles

1. **Fichier corrompu**
   ```
   Erreur: Impossible d'extraire le texte du fichier DOCX
   ```
   - Solution : Vérifier l'intégrité du fichier Word

2. **Format non supporté**
   ```
   Erreur: Le fichier doit être au format .txt, .lrc ou .docx
   ```
   - Solution : Convertir en format supporté

3. **Fichier trop volumineux**
   ```
   Erreur: Le fichier ne doit pas dépasser 1MB
   ```
   - Solution : Réduire la taille ou diviser le contenu

4. **Extraction échouée**
   ```
   Console: Erreur extraction DOCX: [détails]
   ```
   - Solution : Vérifier les logs serveur

---

## 📊 STATISTIQUES

- **Bibliothèque ajoutée** : 1 (mammoth)
- **Fichiers modifiés** : 2
- **Lignes ajoutées** : ~40
- **Formats supportés** : 3 (LRC, TXT, DOCX)
- **Taille max fichier** : 1MB

---

## 🔮 AMÉLIORATIONS FUTURES

### Court terme
- [ ] Support du format .doc (ancien Word)
- [ ] Prévisualisation avant upload
- [ ] Indicateur de progression pour gros fichiers

### Moyen terme
- [ ] Support des fichiers PDF
- [ ] Extraction depuis Google Docs (via URL)
- [ ] Détection automatique de la langue

### Long terme
- [ ] OCR pour images de paroles
- [ ] Import depuis Genius/Musixmatch
- [ ] Traduction automatique

---

## 📚 DOCUMENTATION MAMMOTH

### Installation
```bash
npm install mammoth
```

### Utilisation basique
```typescript
import mammoth from 'mammoth'

// Extraire le texte brut
const result = await mammoth.extractRawText({ arrayBuffer })
console.log(result.value) // Texte extrait

// Extraire en HTML
const htmlResult = await mammoth.convertToHtml({ arrayBuffer })
console.log(htmlResult.value) // HTML
```

### Options avancées
```typescript
const result = await mammoth.extractRawText({
  arrayBuffer,
  options: {
    includeDefaultStyleMap: false,
    convertImage: mammoth.images.inline(function(element) {
      // Gérer les images
    })
  }
})
```

---

## ✅ RÉSULTAT FINAL

**Les fichiers Word (.docx) sont maintenant supportés** :
- ✅ Extraction automatique du texte
- ✅ Suppression de la mise en forme
- ✅ Conservation des sauts de ligne
- ✅ Parsing des timestamps si présents
- ✅ Gestion d'erreur robuste

**Exemple de workflow** :
1. Utilisateur crée des paroles dans Word
2. Upload du fichier .docx via l'interface admin
3. Texte extrait automatiquement
4. Aperçu dans l'éditeur
5. Sauvegarde en base de données
6. Affichage synchronisé sur la page de la chanson

---

*Document généré par Kiro AI · Claude Sonnet 4.5*

# 🔍 Guide de Debugging : Extraction DOCX

> **Erreur** : `Impossible d'extraire le texte du fichier DOCX`  
> **Date** : Avril 2026  
> **Commit** : `71afb77`

---

## 🎯 OBJECTIF

Identifier la cause exacte de l'erreur d'extraction DOCX en analysant les logs détaillés.

---

## 📋 ÉTAPES DE DEBUGGING

### Étape 1 : Redémarrer le Serveur

```bash
# Arrêter le serveur (Ctrl+C)
# Puis redémarrer
npm run dev
```

**Important** : Les nouveaux logs ne seront visibles qu'après le redémarrage.

---

### Étape 2 : Uploader un Fichier DOCX

1. Aller dans **Admin** → **Chansons**
2. Cliquer sur l'icône **Paroles** (📝) d'une chanson
3. Onglet **"Importer"**
4. Sélectionner un fichier `.docx`

---

### Étape 3 : Analyser les Logs Serveur

Regarder la console du serveur (terminal où `npm run dev` tourne).

#### Logs Attendus (Succès)

```
Validation fichier: {
  fileName: 'paroles.docx',
  fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  fileSize: 12345,
  isTextFile: false,
  isDocxFile: true
}

Type de fichier détecté: {
  isTextFile: false,
  isDocxFile: true,
  fileName: 'paroles.docx',
  fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  fileSize: 12345
}

Extraction DOCX en cours...

Début extraction DOCX: {
  name: 'paroles.docx',
  size: 12345,
  type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
}

Conversion en ArrayBuffer...
ArrayBuffer créé, taille: 12345
Extraction du texte avec Mammoth...
Extraction réussie, longueur du texte: 567
Extraction DOCX terminée, longueur: 567
```

#### Logs d'Erreur (À Analyser)

Cherchez ces patterns dans les logs :

---

### 🔍 SCÉNARIO 1 : Fichier Vide

```
Début extraction DOCX: {
  name: 'paroles.docx',
  size: 0,  ← PROBLÈME ICI
  type: '...'
}

Erreur extraction DOCX: Error: Le fichier DOCX est vide
```

**Cause** : Le fichier uploadé est vide  
**Solution** : Vérifier que le fichier DOCX contient du texte

---

### 🔍 SCÉNARIO 2 : ArrayBuffer Vide

```
Début extraction DOCX: {
  name: 'paroles.docx',
  size: 12345,
  type: '...'
}

Conversion en ArrayBuffer...
ArrayBuffer créé, taille: 0  ← PROBLÈME ICI

Erreur extraction DOCX: Error: Le fichier DOCX ne contient pas de données
```

**Cause** : La conversion en ArrayBuffer a échoué  
**Solution** : Problème avec l'API File du navigateur ou Next.js

---

### 🔍 SCÉNARIO 3 : Erreur Mammoth

```
Début extraction DOCX: {
  name: 'paroles.docx',
  size: 12345,
  type: '...'
}

Conversion en ArrayBuffer...
ArrayBuffer créé, taille: 12345
Extraction du texte avec Mammoth...

Erreur extraction DOCX: Error: ...  ← VOIR MESSAGE
Type d'erreur: Error
Message: ...
Stack: ...
```

**Causes possibles** :
- Fichier DOCX corrompu
- Format DOCX invalide
- Ancien format .doc (non supporté)
- Fichier protégé par mot de passe

**Solutions** :
1. Vérifier l'intégrité du fichier
2. Ouvrir le fichier dans Word et le réenregistrer
3. Convertir en .docx moderne
4. Supprimer la protection

---

### 🔍 SCÉNARIO 4 : Texte Vide

```
Début extraction DOCX: {
  name: 'paroles.docx',
  size: 12345,
  type: '...'
}

Conversion en ArrayBuffer...
ArrayBuffer créé, taille: 12345
Extraction du texte avec Mammoth...
Extraction réussie, longueur du texte: 0  ← PROBLÈME ICI

Erreur extraction DOCX: Error: Le fichier DOCX ne contient pas de texte
```

**Cause** : Le fichier DOCX ne contient que des images/tableaux/mise en forme  
**Solution** : Ajouter du texte dans le document Word

---

### 🔍 SCÉNARIO 5 : Type MIME Incorrect

```
Validation fichier: {
  fileName: 'paroles.docx',
  fileType: 'application/octet-stream',  ← Type générique
  fileSize: 12345,
  isTextFile: false,
  isDocxFile: true  ← Détecté par extension
}
```

**Cause** : Le navigateur n'envoie pas le bon type MIME  
**Solution** : Déjà géré par la détection par extension

---

## 🧪 TESTS SUPPLÉMENTAIRES

### Test 1 : Vérifier Mammoth

```bash
npx tsx scripts/test-mammoth.ts
```

**Résultat attendu** :
```
🧪 Test de Mammoth.js

✅ Mammoth importé: object
✅ extractRawText disponible: function

🧪 Test avec ArrayBuffer vide...
✅ Erreur attendue: ...

🧪 Test avec buffer invalide...
✅ Erreur attendue pour buffer invalide: ...

✅ Tests terminés
```

---

### Test 2 : Vérifier le Fichier DOCX

**Méthode 1 : Ouvrir dans Word**
1. Ouvrir le fichier dans Microsoft Word
2. Vérifier qu'il contient du texte
3. Fichier → Enregistrer sous → Format .docx

**Méthode 2 : Vérifier la taille**
```bash
# Windows PowerShell
Get-Item paroles.docx | Select-Object Name, Length

# Résultat attendu
Name          Length
----          ------
paroles.docx  12345
```

**Méthode 3 : Créer un fichier test simple**
1. Ouvrir Word
2. Taper quelques lignes :
   ```
   [00:00] Première ligne
   [00:05] Deuxième ligne
   [00:10] Troisième ligne
   ```
3. Enregistrer en .docx
4. Tester l'upload

---

## 🔧 SOLUTIONS PAR CAUSE

### Cause 1 : Fichier Corrompu
**Symptômes** :
- Erreur Mammoth
- Message cryptique

**Solutions** :
1. Ouvrir dans Word et réenregistrer
2. Copier le contenu dans un nouveau document
3. Utiliser un outil de réparation DOCX en ligne

---

### Cause 2 : Ancien Format .doc
**Symptômes** :
- Extension .doc au lieu de .docx
- Erreur "format invalide"

**Solutions** :
1. Ouvrir dans Word
2. Fichier → Enregistrer sous
3. Format : "Document Word (.docx)"

---

### Cause 3 : Fichier Protégé
**Symptômes** :
- Erreur d'accès
- Mammoth ne peut pas lire

**Solutions** :
1. Ouvrir dans Word
2. Fichier → Informations → Protéger le document
3. Supprimer la protection
4. Réenregistrer

---

### Cause 4 : Problème de Navigateur
**Symptômes** :
- ArrayBuffer vide
- Taille 0 alors que le fichier n'est pas vide

**Solutions** :
1. Essayer un autre navigateur (Chrome, Firefox, Edge)
2. Vider le cache du navigateur
3. Vérifier les extensions de navigateur (désactiver les bloqueurs)

---

### Cause 5 : Problème Next.js
**Symptômes** :
- FormData ne contient pas le fichier
- File est null ou undefined

**Solutions** :
1. Vérifier la configuration Next.js
2. Vérifier que `bodyParser` n'est pas désactivé
3. Redémarrer le serveur

---

## 📊 CHECKLIST DE DEBUGGING

Cochez au fur et à mesure :

### Préparation
- [ ] Serveur redémarré (`npm run dev`)
- [ ] Console serveur visible
- [ ] Fichier DOCX préparé

### Vérifications Fichier
- [ ] Fichier s'ouvre dans Word
- [ ] Fichier contient du texte
- [ ] Taille > 0 octets
- [ ] Format .docx (pas .doc)
- [ ] Pas de protection par mot de passe

### Tests
- [ ] Upload du fichier
- [ ] Logs serveur analysés
- [ ] Erreur identifiée
- [ ] Solution appliquée

### Résolution
- [ ] Upload réussi
- [ ] Texte extrait visible
- [ ] Paroles sauvegardées
- [ ] Aperçu fonctionne

---

## 💡 INFORMATIONS À FOURNIR

Si le problème persiste, fournissez ces informations :

### 1. Logs Serveur Complets
Copiez tous les logs depuis "Validation fichier" jusqu'à "Erreur extraction DOCX"

### 2. Informations Fichier
```
Nom : paroles.docx
Taille : 12345 octets
Type MIME : application/vnd...
Créé avec : Microsoft Word 2021
```

### 3. Environnement
```
OS : Windows 11
Navigateur : Chrome 120
Node.js : v20.x
Next.js : 16.2.3
```

### 4. Contenu du Fichier
Exemple du texte dans le fichier DOCX (premières lignes)

---

## 🎯 PROCHAINES ÉTAPES

### Si l'erreur persiste après debugging :

1. **Créer un fichier test minimal**
   ```
   Ouvrir Word → Taper "Test" → Enregistrer test.docx
   ```

2. **Tester avec ce fichier**
   - Si ça marche : Problème avec le fichier original
   - Si ça ne marche pas : Problème avec Mammoth ou l'environnement

3. **Alternative temporaire**
   - Copier le texte du DOCX
   - Coller dans un fichier .txt
   - Uploader le .txt

---

## 📚 RESSOURCES

- **Mammoth.js** : https://github.com/mwilliamson/mammoth.js
- **Next.js FormData** : https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- **File API** : https://developer.mozilla.org/en-US/docs/Web/API/File

---

*Guide créé par Kiro AI · Claude Sonnet 4.5*

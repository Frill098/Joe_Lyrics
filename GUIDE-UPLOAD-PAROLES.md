# 📖 Guide d'Utilisation : Upload des Paroles

> **Pour** : Administrateurs et Éditeurs  
> **Objectif** : Uploader et gérer les paroles des chansons

---

## 🎯 FORMATS SUPPORTÉS

### 1. Fichiers Word (.docx) ⭐ RECOMMANDÉ
- ✅ **Avantage** : Upload direct depuis Word
- ✅ **Extraction automatique** : Le texte est extrait automatiquement
- ✅ **Pas de conversion** : Plus besoin de copier-coller
- ✅ **Taille max** : 1 MB

**Exemple** :
```
Document Word contenant :
[00:00] Première ligne de la chanson
[00:05] Deuxième ligne
[00:10] Troisième ligne
```

### 2. Fichiers Texte (.txt)
- ✅ **Simple** : Format texte brut
- ✅ **Éditable** : Modification possible avant sauvegarde
- ✅ **Flexible** : Avec ou sans timestamps

**Exemple** :
```
[00:00] Première ligne
[00:05] Deuxième ligne
Ligne sans timestamp
```

### 3. Fichiers LRC (.lrc)
- ✅ **Standard karaoke** : Format synchronisé
- ✅ **Précision** : Timestamps au centième de seconde
- ✅ **Compatible** : Avec tous les lecteurs karaoke

**Exemple** :
```
[00:12.00] Première ligne
[00:15.50] Deuxième ligne
[00:20.00] Troisième ligne
```

---

## 📝 COMMENT UPLOADER DES PAROLES

### Méthode 1 : Via l'Éditeur de Paroles (Recommandé)

#### Étape 1 : Accéder à l'Éditeur
1. Aller dans **Admin** → **Chansons**
2. Cliquer sur l'icône **Paroles** (📝) de la chanson
3. L'éditeur s'ouvre sur le côté droit

#### Étape 2 : Importer le Fichier
1. Cliquer sur l'onglet **"Importer"**
2. Glisser-déposer votre fichier ou cliquer pour sélectionner
3. Formats acceptés : `.docx`, `.txt`, `.lrc`

#### Étape 3 : Vérification

**Pour les fichiers DOCX** :
- ✅ L'extraction est automatique
- ✅ Les paroles sont sauvegardées immédiatement
- ✅ L'aperçu s'affiche automatiquement

**Pour les fichiers TXT/LRC** :
- ✅ Le texte s'affiche dans l'éditeur
- ✅ Vous pouvez modifier si nécessaire
- ✅ Cliquez sur **"Sauvegarder"** pour enregistrer

#### Étape 4 : Aperçu
1. Cliquer sur l'onglet **"Aperçu"**
2. Vérifier que les paroles sont correctement formatées
3. Vérifier que les timestamps sont parsés (si présents)

---

### Méthode 2 : Édition Manuelle

#### Étape 1 : Accéder à l'Éditeur
1. Aller dans **Admin** → **Chansons**
2. Cliquer sur l'icône **Paroles** (📝) de la chanson

#### Étape 2 : Éditer
1. Rester sur l'onglet **"Éditeur"**
2. Taper ou coller les paroles directement
3. Format recommandé : `[MM:SS] Texte de la ligne`

#### Étape 3 : Sauvegarder
1. Cliquer sur **"Sauvegarder"**
2. Vérifier le message de succès

---

## 🎨 FORMAT DES TIMESTAMPS

### Format LRC (Recommandé)
```
[00:12.00] Première ligne
[00:15.50] Deuxième ligne
[00:20.00] Troisième ligne
```
- **Minutes** : 2 chiffres (00-99)
- **Secondes** : 2 chiffres (00-59)
- **Centièmes** : 2 chiffres optionnels (00-99)

### Format Simple
```
[00:12] Première ligne
[00:15] Deuxième ligne
[00:20] Troisième ligne
```
- **Minutes** : 2 chiffres
- **Secondes** : 2 chiffres

### Sans Timestamps
```
Première ligne
Deuxième ligne
Troisième ligne
```
- ✅ Accepté mais pas de synchronisation

---

## ✅ BONNES PRATIQUES

### 1. Préparation du Fichier Word
- ✅ Utiliser un document simple (pas de tableaux complexes)
- ✅ Une ligne par phrase/strophe
- ✅ Ajouter des lignes vides pour les pauses
- ✅ Inclure les timestamps si disponibles

### 2. Timestamps
- ✅ Utiliser le format `[MM:SS]` ou `[MM:SS.xx]`
- ✅ Vérifier la précision (écouter la chanson)
- ✅ Ajouter des timestamps pour toutes les lignes chantées
- ✅ Laisser vide pour les pauses instrumentales

### 3. Formatage
- ✅ Une ligne par phrase chantée
- ✅ Ligne vide pour les pauses longues
- ✅ Pas de mise en forme (gras, italique) dans les DOCX
- ✅ Éviter les caractères spéciaux non nécessaires

### 4. Vérification
- ✅ Toujours vérifier l'aperçu avant de publier
- ✅ Tester la synchronisation avec le lecteur
- ✅ Corriger les erreurs de frappe
- ✅ Vérifier que tous les timestamps sont corrects

---

## 🐛 RÉSOLUTION DE PROBLÈMES

### Problème 1 : "Fichier trop volumineux"
**Cause** : Le fichier dépasse 1 MB  
**Solution** :
- Réduire la taille du fichier
- Supprimer les images/tableaux du DOCX
- Utiliser un fichier TXT à la place

### Problème 2 : "Format de fichier non supporté"
**Cause** : Le fichier n'est pas .docx, .txt ou .lrc  
**Solution** :
- Convertir en format supporté
- Pour les .doc (ancien Word), enregistrer en .docx
- Pour les PDF, copier le texte dans un fichier texte

### Problème 3 : "Timestamps non parsés"
**Cause** : Format de timestamp incorrect  
**Solution** :
- Utiliser le format `[MM:SS]` ou `[MM:SS.xx]`
- Vérifier qu'il n'y a pas d'espaces dans les crochets
- Exemple correct : `[00:12]` pas `[ 00:12 ]`

### Problème 4 : "Caractères illisibles"
**Cause** : Problème d'encodage (normalement résolu)  
**Solution** :
- Réessayer l'upload
- Vérifier que le fichier n'est pas corrompu
- Utiliser un fichier TXT avec encodage UTF-8

### Problème 5 : "Paroles non synchronisées"
**Cause** : Pas de timestamps ou URL YouTube manquante  
**Solution** :
- Ajouter des timestamps au format `[MM:SS]`
- Vérifier que la chanson a une URL YouTube
- Tester avec le lecteur

---

## 💡 ASTUCES

### Astuce 1 : Créer des Timestamps Rapidement
1. Écouter la chanson
2. Noter les temps de début de chaque ligne
3. Utiliser un éditeur de texte avec rechercher/remplacer
4. Format : `MM:SS Texte` → `[MM:SS] Texte`

### Astuce 2 : Copier depuis Genius/Musixmatch
1. Copier les paroles depuis le site
2. Coller dans un fichier Word
3. Ajouter les timestamps manuellement
4. Uploader le fichier DOCX

### Astuce 3 : Utiliser un Générateur LRC
1. Utiliser un outil en ligne (ex: lrcgenerator.com)
2. Télécharger le fichier .lrc
3. Uploader directement dans l'éditeur

### Astuce 4 : Édition Rapide
1. Uploader un fichier TXT sans timestamps
2. Éditer dans l'éditeur pour ajouter les timestamps
3. Sauvegarder

---

## 📊 EXEMPLES COMPLETS

### Exemple 1 : Chanson Simple (Sans Timestamps)
```
Première ligne de la chanson
Deuxième ligne
Troisième ligne

Refrain première ligne
Refrain deuxième ligne

Couplet 2 première ligne
Couplet 2 deuxième ligne
```

### Exemple 2 : Chanson avec Timestamps
```
[00:00] Introduction instrumentale
[00:12] Première ligne du couplet 1
[00:15] Deuxième ligne du couplet 1
[00:18] Troisième ligne du couplet 1

[00:24] Première ligne du refrain
[00:27] Deuxième ligne du refrain
[00:30] Troisième ligne du refrain

[00:36] Première ligne du couplet 2
[00:39] Deuxième ligne du couplet 2
```

### Exemple 3 : Format LRC Précis
```
[00:00.00] Introduction
[00:12.50] Première ligne du couplet 1
[00:15.75] Deuxième ligne du couplet 1
[00:18.25] Troisième ligne du couplet 1
[00:21.00] 

[00:24.50] Première ligne du refrain
[00:27.25] Deuxième ligne du refrain
[00:30.00] Troisième ligne du refrain
```

---

## 🎉 RÉSULTAT ATTENDU

Après l'upload réussi :
- ✅ Les paroles s'affichent sur la page de la chanson
- ✅ Les timestamps sont synchronisés avec le lecteur (si présents)
- ✅ Les utilisateurs peuvent lire les paroles en écoutant
- ✅ Les paroles peuvent être téléchargées en format LRC

---

## 📞 SUPPORT

Si vous rencontrez des problèmes :
1. Vérifier ce guide
2. Consulter la documentation technique (`CORRECTION-EXTRACTION-DOCX.md`)
3. Contacter l'équipe technique

---

*Guide créé par Kiro AI · Claude Sonnet 4.5*

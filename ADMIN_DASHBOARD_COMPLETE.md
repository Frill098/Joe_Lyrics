# Dashboard Administrateur - JoeLyrics

## ✅ Page créée

### Dashboard Admin (/admin)
Interface complète de gestion pour les administrateurs

## 🎨 Structure

### Layout
- **Sidebar fixe** (gauche) : Navigation principale
- **Main content** (droite) : Contenu dynamique selon l'onglet
- **Responsive** : Adapté mobile et desktop

### Sidebar (Navigation)
- Logo JoeLyrics cliquable
- 5 sections principales :
  - 🏠 Dashboard
  - 👤 Artistes
  - 💿 Albums
  - 🎵 Lyrics
  - 🔊 Audio Uploads
- Bouton déconnexion en bas

## 📊 Sections

### 1. Dashboard (Vue d'ensemble)

#### Cartes statistiques (4 cartes)
1. **Artistes enregistrés**
   - Icône utilisateur (bleu)
   - Nombre total
   - Évolution (+12 cette semaine)

2. **Albums publiés**
   - Icône album (violet)
   - Nombre total
   - Évolution (+15 cette semaine)

3. **Paroles synchronisées**
   - Icône musique (vert)
   - Nombre total
   - Évolution (+45 cette semaine)

4. **Audios téléchargés**
   - Icône audio (orange)
   - Nombre total
   - Évolution (+10 cette semaine)

#### Design des cartes
- Fond blanc avec ombre
- Icône dans cercle coloré
- Chiffre en grand (text-3xl)
- Texte d'évolution en petit

### 2. Gestion des Artistes

#### Barre d'actions
- **Recherche** : Input "Rechercher un artiste..."
- **Boutons** :
  - Actions en vrac
  - Filtrer
  - Ajouter un artiste (bleu)

#### Tableau des artistes
Colonnes :
- **Nom** : Avatar + nom
- **Style** : Genre musical
- **Statut** : Badge (Publié/Brouillon/En attente)
- **Date de Création** : Format YYYY-MM-DD
- **Actions** : Éditer + Supprimer

#### Exemples de données
- Fana Ndl (Gospel Urban, Publié, 2023-01-15)
- Angelique Kidjo (World Gospel, Publié, 2022-11-20)
- Tacha (Worship Moderne, Brouillon, 2024-02-01)
- Déli (Gospel Traditionnel, Publié, 2023-08-10)
- Deborah (Pop Gospel, En attente, 2024-03-05)

#### Statuts avec couleurs
- **Publié** : Badge bleu
- **Brouillon** : Badge gris
- **En attente** : Badge rouge

### 3. Gestion des Albums

#### Barre d'actions
- Recherche "Rechercher un album..."
- Actions en vrac
- Filtrer
- Ajouter un album (bleu)

#### Tableau des albums
Colonnes :
- **Titre** : Nom de l'album
- **Artiste** : Nom de l'artiste
- **Année** : Année de sortie
- **Statut** : Badge coloré
- **Actions** : Éditer + Supprimer

#### Exemples
- Élévation (Fana Ndl, 2023, Publié)
- Racines (Angelique Kidjo, 2022, Publié)
- Nouvel Horizon (Tacha, 2024, Brouillon)
- Louange éternelle (Déli, 2023, Publié)

### 4. Gestion des Paroles

#### Barre d'actions
- Recherche "Rechercher des paroles..."
- Actions en vrac
- Filtrer
- Ajouter des paroles (bleu)

#### Tableau des paroles
Colonnes :
- **Titre Chanson** : Nom de la chanson
- **Artiste** : Nom de l'artiste
- **Album** : Album associé
- **Statut** : Synchronisé/Publié/Brouillon/En attente
- **Actions** : Éditer + Supprimer + Prévisualiser

#### Exemples
- Mon Rocher (Fana Ndl, Élévation, Synchronisé)
- Agolo (Angelique Kidjo, Racines, Publié)
- Esprit Saint (Tacha, Nouvel Horizon, En attente)
- Tu es fidèle (Déli, Louange éternelle, Synchronisé)
- Alléluia (Fana Ndl, Élévation, Brouillon)

#### Statuts des paroles
- **Synchronisé** : Badge bleu foncé
- **Publié** : Badge bleu
- **Brouillon** : Badge gris
- **En attente** : Badge orange

### 5. Gestion des Téléchargements Audio

#### Barre d'actions
- Recherche "Rechercher des fichiers audio..."
- Actions en vrac
- Filtrer
- Télécharger un fichier (bleu)

#### Tableau des audios
Colonnes :
- **Titre** : Nom du fichier
- **Type** : Format (MP3, WAV, etc.)
- **Taille Fichier** : En MB
- **Date Upload** : Date de téléchargement
- **Actions** : Éditer + Supprimer

#### Exemples
- Mon Rocher (MP3, 4.2 MB, 2023-07-20)
- Agolo (WAV, 22.5 MB, 2022-12-01)
- Esprit Saint (MP3, 3.8 MB, 2024-02-05)
- Tu es fidèle (MP3, 5.1 MB, 2023-08-15)

## 🎨 Design System

### Couleurs
- **Sidebar** : Blanc (bg-white)
- **Main** : Gris clair (bg-gray-50)
- **Actif** : Bleu (bg-blue-600)
- **Hover** : Gris clair (hover:bg-gray-100)

### Boutons
- **Primaire** : Bleu (bg-blue-600)
- **Secondaire** : Blanc avec bordure
- **Danger** : Rouge (text-red-600)

### Badges de statut
- **Publié** : bg-blue-100 text-blue-700
- **Brouillon** : bg-gray-100 text-gray-700
- **En attente** : bg-red-100 text-red-700
- **Synchronisé** : bg-blue-100 text-blue-800

### Icônes
- Heroicons outline
- Taille : w-5 h-5 (sidebar), w-6 h-6 (stats)
- Couleur : Selon contexte

### Tableaux
- Fond blanc
- Bordures grises
- Hover sur lignes
- Padding généreux

## 🔐 Sécurité

### Protection de route
- Vérification session NextAuth
- Vérification rôle admin (TODO)
- Redirection si non autorisé

### Permissions
- Seuls les admins peuvent accéder
- Vérification côté serveur (API)
- Logs des actions admin

## 📱 Responsive

### Desktop (lg+)
- Sidebar fixe 256px
- Main content flex-1
- Tableaux scrollables

### Tablet (md)
- Sidebar réduite ou cachée
- Menu hamburger
- Tableaux scrollables

### Mobile
- Sidebar en overlay
- Menu hamburger
- Cartes empilées
- Tableaux simplifiés

## 🚀 Fonctionnalités

### Navigation
- Onglets dynamiques
- État actif visible
- Transitions fluides

### Recherche
- Recherche en temps réel
- Filtrage par colonne
- Tri des résultats

### Actions
- Édition inline
- Suppression avec confirmation
- Actions en vrac
- Export de données

### Stats
- Chargement depuis API
- Mise à jour en temps réel
- Évolution hebdomadaire
- Graphiques (futur)

## 📊 APIs utilisées

### GET /api/artistes
- Liste tous les artistes
- Comptage total
- Filtrage et recherche

### GET /api/albums
- Liste tous les albums
- Comptage total
- Relations avec artistes

### GET /api/chansons
- Liste toutes les chansons
- Comptage total
- Relations avec artistes et albums

### POST /api/artistes
- Création d'artiste (admin only)
- Validation Zod
- Upload d'image

### PUT /api/artistes/[id]
- Modification d'artiste
- Validation
- Historique des changements

### DELETE /api/artistes/[id]
- Suppression d'artiste
- Vérification dépendances
- Soft delete possible

## 🎯 Prochaines étapes

### Fonctionnalités
- [ ] Formulaires de création/édition
- [ ] Upload d'images et fichiers
- [ ] Gestion des permissions
- [ ] Logs d'activité admin
- [ ] Export CSV/Excel
- [ ] Statistiques avancées
- [ ] Graphiques et charts
- [ ] Notifications admin

### UX
- [ ] Pagination des tableaux
- [ ] Tri par colonnes
- [ ] Filtres avancés
- [ ] Actions en vrac
- [ ] Prévisualisation
- [ ] Drag & drop upload
- [ ] Éditeur WYSIWYG

### Sécurité
- [ ] Vérification rôle admin
- [ ] Logs des actions
- [ ] Rate limiting
- [ ] Validation stricte
- [ ] Backup automatique

## 💡 Notes techniques

### État local
- `activeTab`: Onglet actif
- `stats`: Statistiques dashboard
- `loading`: État de chargement
- `searchQuery`: Recherche

### Hooks
- `useSession`: Authentification
- `useRouter`: Navigation
- `useState`: État local
- `useEffect`: Chargement données

### Performance
- Lazy loading des onglets
- Pagination des tableaux
- Cache des stats
- Debounce sur recherche

### Accessibilité
- Navigation clavier
- ARIA labels
- Focus visible
- Contraste suffisant

## 📝 Checklist

- [x] Structure sidebar + main
- [x] Navigation par onglets
- [x] Dashboard avec stats
- [x] Gestion artistes (tableau)
- [x] Gestion albums (structure)
- [x] Gestion paroles (structure)
- [x] Gestion audio (structure)
- [x] Protection de route
- [x] Design responsive
- [ ] Formulaires CRUD
- [ ] Upload de fichiers
- [ ] Vérification rôle admin
- [ ] Tests complets

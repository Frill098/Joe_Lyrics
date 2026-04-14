# Guide de Test - JoeLyrics

## 🚀 Démarrage Rapide

### 1. Installation

```bash
# Installer les dépendances
npm install

# Configurer la base de données
npm run db:push

# Créer les comptes de test
npm run seed:users
```

### 2. Lancer l'application

```bash
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

---

## 🔐 Comptes de Test

### Utilisateur Standard
- **Email:** `user@joelyrics.com`
- **Mot de passe:** `user123`
- **Accès:** Dashboard utilisateur, pages publiques

### Administrateur
- **Email:** `admin@joelyrics.com`
- **Mot de passe:** `admin123`
- **Accès:** Dashboard admin, toutes les fonctionnalités

---

## 🧪 Scénarios de Test

### Test 1: Inscription d'un nouvel utilisateur

1. Allez sur `http://localhost:3000/auth/register`
2. Remplissez le formulaire :
   - Nom: "Test User"
   - Email: "test@example.com"
   - Mot de passe: "test123"
   - Confirmez le mot de passe
3. Cochez "J'accepte les CGU"
4. Cliquez sur "Créer mon compte"
5. ✅ Vous devriez être redirigé vers `/auth/login` avec un message de succès

### Test 2: Connexion utilisateur

1. Allez sur `http://localhost:3000/auth/login`
2. Entrez les identifiants :
   - Email: `user@joelyrics.com`
   - Mot de passe: `user123`
3. Cliquez sur "Se connecter"
4. ✅ Vous devriez être redirigé vers `/dashboard`
5. ✅ Vérifiez que toutes les sections s'affichent :
   - Message de bienvenue
   - Mes Favoris
   - Mes Téléchargements
   - Historique d'Écoute
   - Mes Commentaires
   - Activité Récente
   - Paramètres du Compte

### Test 3: Navigation utilisateur

1. Connecté en tant qu'utilisateur
2. Testez la navigation :
   - ✅ Cliquez sur "Artistes" → Liste des artistes
   - ✅ Cliquez sur "Chansons" → Page chansons avec sections
   - ✅ Cliquez sur "Albums" → Liste des albums par année
   - ✅ Cliquez sur "Actualités" → Liste des articles
3. Testez les filtres et recherches
4. Testez les cartes interactives (hover effects)

### Test 4: Tentative d'accès admin (utilisateur)

1. Connecté en tant qu'utilisateur standard
2. Essayez d'accéder à `http://localhost:3000/admin`
3. ❌ Vous devriez être bloqué ou redirigé
4. ✅ Message d'erreur ou redirection vers dashboard

### Test 5: Connexion administrateur

1. Déconnectez-vous
2. Allez sur `http://localhost:3000/auth/login`
3. Entrez les identifiants admin :
   - Email: `admin@joelyrics.com`
   - Mot de passe: `admin123`
4. Cliquez sur "Se connecter"
5. ✅ Vous devriez être redirigé vers `/dashboard`

### Test 6: Accès dashboard admin

1. Connecté en tant qu'admin
2. Allez sur `http://localhost:3000/admin`
3. ✅ Vous devriez voir le dashboard admin avec :
   - Sidebar de navigation
   - 4 cartes de statistiques
   - Onglets : Dashboard, Artistes, Albums, Lyrics, Audio

### Test 7: Gestion des artistes (admin)

1. Dans le dashboard admin
2. Cliquez sur "Artistes" dans la sidebar
3. ✅ Vérifiez l'affichage du tableau
4. Testez la recherche d'artiste
5. Testez les boutons d'action (éditer, supprimer)
6. Cliquez sur "Ajouter un artiste"

### Test 8: Navigation entre onglets (admin)

1. Dans le dashboard admin
2. Testez chaque onglet :
   - ✅ Dashboard → Statistiques
   - ✅ Artistes → Tableau de gestion
   - ✅ Albums → Section albums
   - ✅ Lyrics → Section paroles
   - ✅ Audio → Section audio
3. Vérifiez que l'onglet actif est bien mis en surbrillance

### Test 9: Mot de passe oublié

1. Allez sur `http://localhost:3000/auth/login`
2. Cliquez sur "Mot de passe oublié ?"
3. Entrez un email : `user@joelyrics.com`
4. Cliquez sur "Envoyer le lien"
5. ✅ Message de confirmation affiché
6. ✅ Lien "Retour à la connexion" fonctionne

### Test 10: Déconnexion

1. Connecté (utilisateur ou admin)
2. Cliquez sur le bouton de déconnexion
3. ✅ Vous devriez être redirigé vers la page d'accueil
4. ✅ Tentative d'accès à `/dashboard` → Redirection vers login
5. ✅ Session supprimée

---

## 🎨 Tests Visuels

### Responsive Design

Testez sur différentes tailles d'écran :

1. **Desktop (1920x1080)**
   - ✅ Layout 2 colonnes sur dashboard
   - ✅ Sidebar admin visible
   - ✅ Grilles 3-4 colonnes

2. **Tablet (768x1024)**
   - ✅ Layout adaptatif
   - ✅ Grilles 2-3 colonnes
   - ✅ Menu hamburger

3. **Mobile (375x667)**
   - ✅ Layout 1 colonne
   - ✅ Menu mobile
   - ✅ Cartes empilées
   - ✅ Texte lisible

### Thème et Couleurs

- ✅ Dégradés sur pages auth
- ✅ Couleurs cohérentes (bleu, violet, rose)
- ✅ Contraste suffisant
- ✅ Hover effects visibles

### Animations

- ✅ Transitions fluides
- ✅ Hover sur cartes
- ✅ Boutons interactifs
- ✅ Chargement smooth

---

## 🔍 Tests API

### Test des endpoints

```bash
# Tester la création d'utilisateur
curl -X POST http://localhost:3000/api/utilisateurs \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test","email":"test@test.com","mot_de_passe":"test123","role":"user"}'

# Tester la liste des artistes
curl http://localhost:3000/api/artistes

# Tester la liste des chansons
curl http://localhost:3000/api/chansons

# Tester la liste des albums
curl http://localhost:3000/api/albums
```

---

## 🐛 Problèmes Courants

### Erreur: "Cannot connect to database"

**Solution:**
```bash
# Vérifier la connexion
npm run db:push

# Vérifier les variables d'environnement
cat .env
```

### Erreur: "NextAuth configuration error"

**Solution:**
```bash
# Générer un nouveau secret
openssl rand -base64 32

# Ajouter dans .env
NEXTAUTH_SECRET="votre-nouveau-secret"
```

### Erreur: "Comptes de test non trouvés"

**Solution:**
```bash
# Recréer les comptes
npm run seed:users
```

### Erreur: "Module not found: bcryptjs"

**Solution:**
```bash
# Réinstaller les dépendances
npm install
```

---

## 📊 Checklist de Test

### Authentification
- [ ] Inscription fonctionne
- [ ] Connexion utilisateur fonctionne
- [ ] Connexion admin fonctionne
- [ ] Déconnexion fonctionne
- [ ] Mot de passe oublié fonctionne
- [ ] Protection des routes fonctionne

### Dashboard Utilisateur
- [ ] Affichage correct
- [ ] Sections visibles
- [ ] Liens fonctionnels
- [ ] Responsive

### Dashboard Admin
- [ ] Accès réservé aux admins
- [ ] Sidebar navigation
- [ ] Statistiques affichées
- [ ] Tableaux fonctionnels
- [ ] Recherche fonctionne

### Pages Publiques
- [ ] Page d'accueil
- [ ] Page artistes avec filtres
- [ ] Page chansons avec sections
- [ ] Page albums par année
- [ ] Page actualités

### Navigation
- [ ] Header avec liens
- [ ] Footer avec liens
- [ ] Menu mobile
- [ ] Breadcrumbs

### Performance
- [ ] Chargement rapide
- [ ] Pas d'erreurs console
- [ ] Images optimisées
- [ ] Transitions fluides

---

## 📝 Rapport de Bug

Si vous trouvez un bug, notez :

1. **Étapes pour reproduire**
2. **Comportement attendu**
3. **Comportement observé**
4. **Navigateur et version**
5. **Captures d'écran**
6. **Messages d'erreur console**

---

## 🎯 Prochains Tests

- [ ] Tests d'intégration avec Jest
- [ ] Tests E2E avec Playwright
- [ ] Tests de charge
- [ ] Tests de sécurité
- [ ] Tests d'accessibilité

---

**Dernière mise à jour:** $(date)  
**Version:** 1.0.0

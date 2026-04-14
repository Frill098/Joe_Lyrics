# 🚀 Démarrage Rapide - JoeLyrics

## Installation et Configuration

### 1. Cloner le projet

```bash
git clone https://github.com/Frill098/Joe_Lyrics.git
cd Joe_Lyrics
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Copiez le fichier `.env.example` vers `.env` et remplissez les valeurs :

```bash
cp .env.example .env
```

Éditez `.env` avec vos informations :

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/joe_lyrics"
DATABASE_URL_POOLER="postgresql://user:password@localhost:6543/joe_lyrics?pgbouncer=true"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
```

### 4. Initialiser la base de données

```bash
# Créer les tables
npm run db:push

# Créer les comptes de test
npm run seed:users
```

### 5. Lancer l'application

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

---

## 🔐 Identifiants de Test

### Compte Utilisateur
- **Email:** `user@joelyrics.com`
- **Mot de passe:** `user123`
- **Accès:** Dashboard utilisateur

### Compte Admin
- **Email:** `admin@joelyrics.com`
- **Mot de passe:** `admin123`
- **Accès:** Dashboard admin + toutes fonctionnalités

---

## 📱 Pages Disponibles

### Pages Publiques
- `/` - Page d'accueil
- `/artistes` - Liste des artistes avec filtres
- `/chansons` - Chansons style Spotify
- `/albums` - Albums organisés par année
- `/actualites` - Articles et actualités

### Pages d'Authentification
- `/auth/login` - Connexion
- `/auth/register` - Inscription
- `/auth/forgot-password` - Mot de passe oublié

### Pages Protégées
- `/dashboard` - Dashboard utilisateur (nécessite connexion)
- `/admin` - Dashboard admin (nécessite rôle admin)

---

## 🧪 Tester l'Application

### Test Rapide

1. **Connexion utilisateur**
   ```
   http://localhost:3000/auth/login
   Email: user@joelyrics.com
   Mot de passe: user123
   ```

2. **Accès dashboard utilisateur**
   ```
   http://localhost:3000/dashboard
   ```

3. **Connexion admin**
   ```
   http://localhost:3000/auth/login
   Email: admin@joelyrics.com
   Mot de passe: admin123
   ```

4. **Accès dashboard admin**
   ```
   http://localhost:3000/admin
   ```

### Tests Complets

Consultez [TESTING_GUIDE.md](./TESTING_GUIDE.md) pour les scénarios de test détaillés.

---

## 📚 Documentation

- [TEST_CREDENTIALS.md](./TEST_CREDENTIALS.md) - Identifiants et création de comptes
- [TESTING_GUIDE.md](./TESTING_GUIDE.md) - Guide de test complet
- [MUSIC_PAGES_COMPLETE.md](./MUSIC_PAGES_COMPLETE.md) - Documentation pages musicales
- [AUTH_PAGES_COMPLETE.md](./AUTH_PAGES_COMPLETE.md) - Documentation authentification
- [DASHBOARD_COMPLETE.md](./DASHBOARD_COMPLETE.md) - Documentation dashboard utilisateur
- [ADMIN_DASHBOARD_COMPLETE.md](./ADMIN_DASHBOARD_COMPLETE.md) - Documentation dashboard admin
- [NAVIGATION_UPDATE.md](./NAVIGATION_UPDATE.md) - Documentation navigation

---

## 🛠️ Scripts Disponibles

```bash
# Développement
npm run dev              # Lancer le serveur de développement

# Base de données
npm run db:push          # Synchroniser le schéma Prisma
npm run db:migrate       # Créer une migration
npm run db:studio        # Ouvrir Prisma Studio
npm run seed:users       # Créer les comptes de test

# Build et Production
npm run build            # Build pour production
npm run start            # Lancer en production

# Tests
npm run test:api         # Tester les APIs
npm run test:supabase    # Tester Supabase

# Utilitaires
npm run lint             # Linter le code
npm run check:config     # Vérifier la configuration
```

---

## 🎨 Stack Technique

- **Framework:** Next.js 16 (App Router)
- **UI:** React 18 + Tailwind CSS
- **Base de données:** PostgreSQL (via Supabase)
- **ORM:** Prisma
- **Authentification:** NextAuth.js
- **Storage:** Supabase Storage
- **Validation:** Zod
- **Hachage:** bcryptjs

---

## 🌟 Fonctionnalités Principales

### Pour les Utilisateurs
✅ Inscription et connexion sécurisées  
✅ Dashboard personnalisé  
✅ Favoris et historique d'écoute  
✅ Commentaires sur chansons  
✅ Téléchargement de paroles PDF  
✅ Navigation intuitive  

### Pour les Administrateurs
✅ Dashboard admin complet  
✅ Gestion des artistes (CRUD)  
✅ Gestion des albums (CRUD)  
✅ Gestion des paroles synchronisées  
✅ Gestion des fichiers audio  
✅ Statistiques en temps réel  

### Pages Musicales
✅ Style Spotify avec sections dynamiques  
✅ Filtres et recherche avancés  
✅ Organisation par année (albums)  
✅ Détection artistes béninois  
✅ Extraction automatique de genres  

---

## 🐛 Problèmes Courants

### Erreur de connexion à la base de données

```bash
# Vérifier la connexion
npm run db:push
```

### Erreur NextAuth

```bash
# Générer un nouveau secret
openssl rand -base64 32
# Ajouter dans .env
NEXTAUTH_SECRET="votre-secret"
```

### Comptes de test non trouvés

```bash
# Recréer les comptes
npm run seed:users
```

---

## 📞 Support

Pour plus d'aide :
1. Consultez la documentation dans le dossier racine
2. Vérifiez les logs de la console
3. Consultez [TESTING_GUIDE.md](./TESTING_GUIDE.md)

---

## 🎯 Prochaines Étapes

1. ✅ Tester l'application localement
2. ✅ Créer des comptes de test
3. ✅ Explorer toutes les pages
4. 📝 Ajouter du contenu (artistes, albums, chansons)
5. 🚀 Déployer en production

---

**Bon développement ! 🎵**

# Identifiants de Test - JoeLyrics

## 🔐 Comptes de Test

### 👤 Compte Utilisateur Standard

**Email:** `user@joelyrics.com`  
**Mot de passe:** `user123`  
**Rôle:** `user`

**Accès:**
- ✅ Dashboard utilisateur (`/dashboard`)
- ✅ Pages publiques (artistes, chansons, albums)
- ✅ Favoris et commentaires
- ✅ Historique d'écoute
- ❌ Dashboard admin (`/admin`)

---

### 👨‍💼 Compte Administrateur

**Email:** `admin@joelyrics.com`  
**Mot de passe:** `admin123`  
**Rôle:** `admin`

**Accès:**
- ✅ Dashboard admin (`/admin`)
- ✅ Gestion des artistes
- ✅ Gestion des albums
- ✅ Gestion des paroles
- ✅ Gestion des fichiers audio
- ✅ Toutes les fonctionnalités utilisateur

---

## 🚀 Création des comptes

### Option 1: Script automatique

Exécutez le script de seed pour créer automatiquement les comptes :

```bash
# Avec npm
npm run seed:users

# Avec yarn
yarn seed:users

# Avec pnpm
pnpm seed:users

# Directement avec ts-node
npx ts-node scripts/seed-test-users.ts
```

### Option 2: Création manuelle via API

#### Créer un utilisateur standard

```bash
curl -X POST http://localhost:3000/api/utilisateurs \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Utilisateur Test",
    "email": "user@joelyrics.com",
    "mot_de_passe": "user123",
    "role": "user"
  }'
```

#### Créer un administrateur

```bash
curl -X POST http://localhost:3000/api/utilisateurs \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Administrateur",
    "email": "admin@joelyrics.com",
    "mot_de_passe": "admin123",
    "role": "admin"
  }'
```

### Option 3: Via l'interface d'inscription

1. Allez sur `/auth/register`
2. Remplissez le formulaire
3. Modifiez le rôle en base de données si nécessaire

---

## 🧪 Tests de Connexion

### Test Utilisateur Standard

1. Allez sur `/auth/login`
2. Entrez :
   - Email: `user@joelyrics.com`
   - Mot de passe: `user123`
3. Cliquez sur "Se connecter"
4. Vous serez redirigé vers `/dashboard`

### Test Administrateur

1. Allez sur `/auth/login`
2. Entrez :
   - Email: `admin@joelyrics.com`
   - Mot de passe: `admin123`
3. Cliquez sur "Se connecter"
4. Vous serez redirigé vers `/dashboard`
5. Accédez à `/admin` pour le dashboard admin

---

## 🔒 Sécurité

### Mots de passe

Les mots de passe sont hachés avec **bcrypt** (10 rounds) avant d'être stockés en base de données.

### Sessions

Les sessions sont gérées par **NextAuth.js** avec des tokens JWT sécurisés.

### Protection des routes

- `/dashboard` : Nécessite authentification
- `/admin` : Nécessite authentification + rôle admin (à implémenter)

---

## 📝 Notes Importantes

### ⚠️ Environnement de Production

**NE JAMAIS** utiliser ces identifiants en production !

Ces comptes sont uniquement pour le développement et les tests.

### 🔄 Réinitialisation

Pour réinitialiser les comptes de test :

```bash
# Supprimer les utilisateurs de test
npx prisma studio
# Puis supprimer manuellement les utilisateurs

# Ou via SQL
psql -d joe_lyrics -c "DELETE FROM utilisateur WHERE email IN ('user@joelyrics.com', 'admin@joelyrics.com');"

# Recréer les comptes
npm run seed:users
```

---

## 🎯 Scénarios de Test

### Scénario 1: Utilisateur Standard

1. ✅ Connexion avec compte user
2. ✅ Accès au dashboard utilisateur
3. ✅ Ajout de favoris
4. ✅ Écoute de chansons
5. ✅ Ajout de commentaires
6. ❌ Tentative d'accès à `/admin` (devrait être bloqué)

### Scénario 2: Administrateur

1. ✅ Connexion avec compte admin
2. ✅ Accès au dashboard admin
3. ✅ Gestion des artistes (CRUD)
4. ✅ Gestion des albums (CRUD)
5. ✅ Gestion des paroles (CRUD)
6. ✅ Upload de fichiers audio

### Scénario 3: Déconnexion

1. ✅ Clic sur "Déconnexion"
2. ✅ Redirection vers page d'accueil
3. ✅ Session supprimée
4. ❌ Accès aux pages protégées bloqué

---

## 🐛 Dépannage

### Problème: "Email ou mot de passe incorrect"

**Solutions:**
1. Vérifiez que les comptes existent en base de données
2. Exécutez le script de seed : `npm run seed:users`
3. Vérifiez que bcrypt est installé : `npm install bcryptjs`
4. Vérifiez les logs de l'API dans la console

### Problème: "Redirection infinie"

**Solutions:**
1. Vérifiez la configuration NextAuth dans `lib/auth.ts`
2. Vérifiez les variables d'environnement (NEXTAUTH_SECRET, etc.)
3. Videz le cache du navigateur
4. Vérifiez les cookies de session

### Problème: "Accès refusé à /admin"

**Solutions:**
1. Vérifiez que l'utilisateur a le rôle `admin` en base
2. Vérifiez la logique de protection de route
3. Vérifiez la session NextAuth (devrait contenir le rôle)

---

## 📊 Structure de la Base de Données

### Table `utilisateur`

```sql
CREATE TABLE utilisateur (
  id_utilisateur SERIAL PRIMARY KEY,
  nom VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  mot_de_passe VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  date_inscription TIMESTAMP DEFAULT NOW()
);
```

### Rôles disponibles

- `user` : Utilisateur standard
- `admin` : Administrateur

---

## 🔗 Liens Utiles

- [Documentation NextAuth.js](https://next-auth.js.org/)
- [Documentation Prisma](https://www.prisma.io/docs)
- [Documentation bcrypt](https://github.com/kelektiv/node.bcrypt.js)

---

## 📞 Support

En cas de problème, vérifiez :
1. Les logs de la console navigateur
2. Les logs du serveur Next.js
3. Les logs de la base de données
4. Le fichier `.env` (variables d'environnement)

---

**Dernière mise à jour:** $(date)  
**Version:** 1.0.0

# Quick Start - Backend API

## 🚀 Démarrage Rapide

### 1. Vérifier la configuration

```bash
# Vérifier que les variables d'environnement sont configurées
cat .env
```

Vous devriez voir :
```
DATABASE_URL="postgresql://..."
DATABASE_URL_POOLER="postgresql://..."
```

---

### 2. Installer les dépendances

```bash
npm install
```

---

### 3. Générer le client Prisma

```bash
npx prisma generate
```

---

### 4. Peupler la base de données

```bash
# Installer tsx pour exécuter le script de seed
npm install -D tsx

# Exécuter le seed
npm run db:seed
```

Cela va créer :
- 3 utilisateurs (dont 1 admin)
- 3 artistes (Youssoupha, Nekfeu, Orelsan)
- 3 albums
- 3 chansons
- Commentaires, favoris, abonnements, écoutes
- 2 articles
- 2 événements

---

### 5. Lancer le serveur

```bash
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

---

## ✅ Tester les API

### Option 1 : Avec curl

```bash
# Tester l'API artistes
curl http://localhost:3000/api/artistes

# Tester un artiste spécifique
curl http://localhost:3000/api/artistes/youssoupha

# Tester les statistiques
curl http://localhost:3000/api/stats?type=global
```

---

### Option 2 : Avec REST Client (VS Code)

1. Installer l'extension "REST Client" dans VS Code
2. Ouvrir le fichier `API_EXAMPLES.http`
3. Cliquer sur "Send Request" au-dessus de chaque requête

---

### Option 3 : Avec Postman/Insomnia

Importer les requêtes depuis `API_EXAMPLES.http`

---

## 🔍 Explorer la base de données

```bash
# Ouvrir Prisma Studio
npm run db:studio
```

Interface web sur `http://localhost:5555`

---

## 📊 Vérifier que tout fonctionne

### Test 1 : Liste des artistes
```bash
curl http://localhost:3000/api/artistes
```

Réponse attendue : Array avec 3 artistes

---

### Test 2 : Détails d'un artiste
```bash
curl http://localhost:3000/api/artistes/youssoupha
```

Réponse attendue : Objet artiste avec albums et chansons

---

### Test 3 : Statistiques globales
```bash
curl http://localhost:3000/api/stats?type=global
```

Réponse attendue : Objet avec totaux et tops

---

### Test 4 : Créer un artiste
```bash
curl -X POST http://localhost:3000/api/artistes \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test Artiste",
    "slug": "test-artiste",
    "biographie": "Artiste de test"
  }'
```

Réponse attendue : Artiste créé avec status 201

---

## 🐛 Dépannage

### Erreur : "Cannot find module '@prisma/client'"
```bash
npx prisma generate
```

### Erreur : "Database connection failed"
Vérifier les variables d'environnement dans `.env`

### Erreur : "Port 3000 already in use"
```bash
# Tuer le processus sur le port 3000
npx kill-port 3000

# Ou utiliser un autre port
PORT=3001 npm run dev
```

### Erreur lors du seed
```bash
# Réinitialiser la base de données
npx prisma migrate reset

# Relancer le seed
npm run db:seed
```

---

## 📝 Données de test créées

### Utilisateurs
- **Admin** : admin@example.com / admin123
- **User 1** : jean@example.com / password123
- **User 2** : marie@example.com / password123

### Artistes
- Youssoupha (slug: youssoupha)
- Nekfeu (slug: nekfeu)
- Orelsan (slug: orelsan)

### Albums
- Noir Désir (Youssoupha, 2011)
- Feu (Nekfeu, 2015)
- Civilisation (Orelsan, 2021)

### Chansons
- Dreamin' (Youssoupha)
- On Verra (Nekfeu)
- La Pluie (Orelsan)

---

## 🎯 Prochaines étapes

1. Tester tous les endpoints avec `API_EXAMPLES.http`
2. Explorer la base de données avec Prisma Studio
3. Consulter `API_DOCUMENTATION.md` pour la doc complète
4. Lire `NEXT_STEPS.md` pour les fonctionnalités à ajouter

---

## 📚 Documentation

- `API_DOCUMENTATION.md` - Documentation complète des endpoints
- `API_EXAMPLES.http` - Exemples de requêtes
- `BACKEND_README.md` - Vue d'ensemble du backend
- `NEXT_STEPS.md` - Fonctionnalités à implémenter

---

## 🆘 Besoin d'aide ?

1. Vérifier les logs du serveur
2. Consulter la documentation
3. Vérifier la base de données avec Prisma Studio
4. Tester avec les exemples fournis

Bon développement ! 🚀

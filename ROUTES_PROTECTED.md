# 🔒 Routes API Protégées - Résumé

## ✅ Routes Protégées (Admin Uniquement)

### Artistes
- ✅ POST /api/artistes - Créer un artiste
- ✅ PUT /api/artistes/[slug] - Modifier un artiste
- ✅ DELETE /api/artistes/[slug] - Supprimer un artiste

### Albums
- ✅ POST /api/albums - Créer un album
- ✅ PUT /api/albums/[slug] - Modifier un album
- ✅ DELETE /api/albums/[slug] - Supprimer un album

### Chansons
- ✅ POST /api/chansons - Créer une chanson
- ✅ PUT /api/chansons/[slug] - Modifier une chanson
- ✅ DELETE /api/chansons/[slug] - Supprimer une chanson

## 🟢 Routes Publiques (Lecture)

- GET /api/artistes
- GET /api/artistes/[slug]
- GET /api/albums
- GET /api/albums/[slug]
- GET /api/chansons
- GET /api/chansons/[slug]

## 📝 Routes Restantes à Protéger

### Articles (Admin)
- [ ] POST /api/articles
- [ ] PUT /api/articles/[slug]
- [ ] DELETE /api/articles/[slug]

### Événements (Admin)
- [ ] POST /api/evenements
- [ ] PUT /api/evenements/[id]
- [ ] DELETE /api/evenements/[id]

### Lyrics (Admin)
- [ ] POST /api/lyrics/upload
- [ ] DELETE /api/lyrics/[chansonId]

### Commentaires (Auth + Propriétaire)
- [ ] POST /api/commentaires (Auth)
- [ ] PUT /api/commentaires/[id] (Propriétaire/Admin)
- [ ] DELETE /api/commentaires/[id] (Propriétaire/Admin)

### Favoris (Auth)
- [ ] POST /api/favoris
- [ ] DELETE /api/favoris

### Abonnements (Auth)
- [ ] POST /api/abonnements
- [ ] DELETE /api/abonnements

### Écoutes (Auth)
- [ ] POST /api/ecoutes

### Utilisateurs (Mixed)
- [ ] GET /api/utilisateurs (Admin - liste complète)
- [ ] POST /api/utilisateurs (Admin - création)
- [ ] GET /api/utilisateurs/[id] (Propriétaire/Admin)
- [ ] PUT /api/utilisateurs/[id] (Propriétaire/Admin)
- [ ] DELETE /api/utilisateurs/[id] (Propriétaire/Admin)

---

## 🧪 Test des Routes Protégées

### Test Sans Authentification (Doit échouer)

```bash
# Créer un artiste sans auth
curl -X POST http://localhost:3000/api/artistes \
  -H "Content-Type: application/json" \
  -d '{"nom": "Test", "slug": "test"}'

# Résultat attendu: 401 Unauthorized
```

### Test Avec Authentification Admin

```bash
# 1. Se connecter
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@joellyrics.com", "password": "Admin123!"}' \
  -c cookies.txt

# 2. Créer un artiste
curl -X POST http://localhost:3000/api/artistes \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nom": "Test Artiste", "slug": "test-artiste"}'

# Résultat attendu: 201 Created
```

### Test Avec Utilisateur Non-Admin (Doit échouer)

```bash
# Créer un artiste avec un compte user
curl -X POST http://localhost:3000/api/artistes \
  -H "Content-Type: application/json" \
  -b user_cookies.txt \
  -d '{"nom": "Test", "slug": "test"}'

# Résultat attendu: 403 Forbidden
```

---

## 📊 Statistiques

- Routes protégées: 9/32 (28%)
- Routes admin: 9
- Routes auth: 0 (à faire)
- Routes publiques: 23

---

## 🎯 Prochaines Étapes

1. Protéger les routes Articles (POST, PUT, DELETE)
2. Protéger les routes Événements (POST, PUT, DELETE)
3. Protéger les routes Lyrics (POST, DELETE)
4. Protéger les routes Commentaires (avec vérification propriétaire)
5. Protéger les routes Favoris/Abonnements/Écoutes (auth)
6. Protéger les routes Utilisateurs (mixed)
7. Tester toutes les protections
8. Documenter les codes d'erreur

---

**Dernière mise à jour**: 13 Mars 2026

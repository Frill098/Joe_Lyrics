# Backend API - Plateforme Musicale

## Structure du Backend

Le backend est développé avec Next.js 14 App Router et Prisma ORM.

### Technologies
- **Framework**: Next.js 14 (App Router)
- **ORM**: Prisma
- **Base de données**: PostgreSQL (Supabase)
- **Langage**: TypeScript

---

## Architecture

```
app/api/
├── artistes/          # CRUD artistes
├── albums/            # CRUD albums
├── chansons/          # CRUD chansons
├── utilisateurs/      # Gestion utilisateurs
├── articles/          # CRUD articles/actualités
├── commentaires/      # CRUD commentaires
├── favoris/           # Gestion favoris
├── abonnements/       # Abonnements artistes
├── ecoutes/           # Tracking écoutes
├── stats/             # Statistiques
└── evenements/        # CRUD événements

lib/
├── prisma.ts          # Client Prisma
├── api-response.ts    # Réponses standardisées
└── api-utils.ts       # Utilitaires API

types/
└── index.ts           # Types TypeScript
```

---

## Fonctionnalités Implémentées

### ✅ 1. API Artistes
- Liste avec recherche et filtres
- Création, lecture, mise à jour, suppression
- Relations avec albums, chansons, abonnements

### ✅ 2. API Albums
- CRUD complet
- Filtrage par artiste
- Relations avec artiste et chansons

### ✅ 3. API Chansons
- CRUD complet
- Filtrage par artiste, album, singles
- Recherche dans titres et paroles
- Relations complètes

### ✅ 4. API Utilisateurs
- Inscription et gestion profil
- Liste utilisateurs (admin)
- Relations avec commentaires, favoris, abonnements

### ✅ 5. API Articles
- CRUD complet pour actualités
- Recherche dans titres et contenu
- Relation avec auteur

### ✅ 6. API Commentaires
- CRUD complet
- Filtrage par chanson ou utilisateur
- Relations avec utilisateur et chanson

### ✅ 7. API Favoris
- Ajout/suppression favoris
- Support chansons et artistes
- Enrichissement automatique des données

### ✅ 8. API Abonnements
- S'abonner/se désabonner aux artistes
- Liste des abonnements par utilisateur
- Prévention des doublons

### ✅ 9. API Écoutes & Statistiques
- Enregistrement des écoutes
- Statistiques globales de la plateforme
- Statistiques par artiste
- Statistiques par chanson
- Top 10 chansons et artistes

### ✅ 10. API Événements
- CRUD complet
- Gestion des artistes participants
- Filtrage événements à venir

---

## Installation et Configuration

### 1. Variables d'environnement
```env
DATABASE_URL="postgresql://..."
DATABASE_URL_POOLER="postgresql://..."
```

### 2. Installation des dépendances
```bash
npm install
```

### 3. Générer le client Prisma
```bash
npx prisma generate
```

### 4. Appliquer les migrations
```bash
npx prisma migrate deploy
```

### 5. Lancer le serveur
```bash
npm run dev
```

---

## Utilisation des API

Consultez `API_DOCUMENTATION.md` pour la documentation complète de chaque endpoint.

### Exemple de requête

```javascript
// Créer un artiste
const response = await fetch('/api/artistes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nom: 'Artiste Test',
    slug: 'artiste-test',
    biographie: 'Bio de test'
  })
})

const artiste = await response.json()
```

---

## Gestion des Erreurs

Toutes les API retournent des erreurs standardisées :

```json
{
  "error": "Message d'erreur descriptif"
}
```

### Codes HTTP
- `200`: Succès
- `201`: Création réussie
- `400`: Requête invalide
- `404`: Ressource non trouvée
- `409`: Conflit (doublon)
- `500`: Erreur serveur

---

## Prochaines Étapes

### Sécurité
- [ ] Implémenter NextAuth.js pour l'authentification
- [ ] Ajouter JWT pour les sessions
- [ ] Hasher les mots de passe avec bcrypt
- [ ] Middleware d'authentification
- [ ] Middleware d'autorisation (admin/user)

### Validation
- [ ] Intégrer Zod pour validation des données
- [ ] Schémas de validation par endpoint
- [ ] Messages d'erreur personnalisés

### Performance
- [ ] Implémenter pagination complète
- [ ] Ajouter cache Redis
- [ ] Optimiser les requêtes Prisma
- [ ] Index sur les champs recherchés

### Fonctionnalités
- [ ] Upload d'images (Supabase Storage)
- [ ] Notifications en temps réel
- [ ] Export de données (PDF, CSV)
- [ ] API de recherche avancée
- [ ] Rate limiting

---

## Tests

```bash
# À implémenter
npm run test
npm run test:e2e
```

---

## Contribution

1. Créer une branche feature
2. Développer la fonctionnalité
3. Tester les endpoints
4. Créer une pull request

---

## Support

Pour toute question, consultez la documentation ou créez une issue.

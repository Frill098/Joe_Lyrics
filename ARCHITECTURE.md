# 🏗️ Architecture du Backend

## Vue d'Ensemble

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                         │
│                    React Components / Pages                      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP Requests
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      NEXT.JS 14 APP ROUTER                       │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    API ROUTES (/app/api)                 │   │
│  │                                                           │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │   │
│  │  │ Artistes │  │  Albums  │  │ Chansons │  │  Users  │ │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │   │
│  │                                                           │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │   │
│  │  │ Articles │  │Comments  │  │ Favoris  │  │  Abos   │ │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │   │
│  │                                                           │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐              │   │
│  │  │ Écoutes  │  │  Stats   │  │Événements│              │   │
│  │  └──────────┘  └──────────┘  └──────────┘              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   BUSINESS LOGIC                         │   │
│  │                                                           │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │   │
│  │  │ api-response │  │  api-utils   │  │     auth     │  │   │
│  │  │  (lib/)      │  │   (lib/)     │  │   (lib/)     │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Prisma ORM
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      PRISMA CLIENT                               │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    DATA MODELS                           │   │
│  │                                                           │   │
│  │  Artiste • Album • Chanson • Utilisateur • Article      │   │
│  │  Commentaire • Favori • Abonnement • Ecoute • Evenement │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ SQL Queries
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                   POSTGRESQL (Supabase)                          │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                      TABLES                              │   │
│  │                                                           │   │
│  │  artiste • album • chanson • utilisateur • article       │   │
│  │  commentaire • favori • abonnement • ecoute • evenement  │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Flux de Données

### Exemple : Récupérer un Artiste

```
1. CLIENT
   └─> GET /api/artistes/youssoupha

2. NEXT.JS API ROUTE
   └─> app/api/artistes/[slug]/route.ts
       └─> GET handler

3. PRISMA CLIENT
   └─> prisma.artiste.findUnique({
         where: { slug: 'youssoupha' },
         include: { albums, chansons, _count }
       })

4. POSTGRESQL
   └─> SELECT * FROM artiste WHERE slug = 'youssoupha'
   └─> SELECT * FROM album WHERE id_artiste = X
   └─> SELECT * FROM chanson WHERE id_artiste = X

5. RESPONSE
   └─> JSON {
         id_artiste, nom, slug, photo, biographie,
         albums: [...],
         chansons: [...],
         _count: { abonnements, evenements }
       }
```

---

## 📊 Relations entre Modèles

```
┌──────────────┐
│   Artiste    │
└──────┬───────┘
       │
       ├─────────────┐
       │             │
       ▼             ▼
┌──────────┐   ┌──────────┐
│  Album   │   │ Chanson  │◄────┐
└──────┬───┘   └──────┬───┘     │
       │              │          │
       └──────────────┘          │
                                 │
┌──────────────┐                 │
│ Utilisateur  │                 │
└──────┬───────┘                 │
       │                         │
       ├─────────────┬───────────┼───────────┬──────────┐
       │             │           │           │          │
       ▼             ▼           ▼           ▼          ▼
┌────────────┐ ┌─────────┐ ┌────────┐ ┌─────────┐ ┌────────┐
│Commentaire │ │ Favori  │ │ Ecoute │ │Abonnement│ │Article │
└────────────┘ └─────────┘ └────────┘ └─────────┘ └────────┘
       │             │           │
       └─────────────┴───────────┘
                     │
                     ▼
              ┌──────────┐
              │ Chanson  │
              └──────────┘

┌──────────────┐
│  Evenement   │
└──────┬───────┘
       │
       │ Many-to-Many
       │
       ▼
┌──────────────┐
│   Artiste    │
└──────────────┘
```

---

## 🎯 Endpoints par Ressource

### Artistes
```
GET    /api/artistes              → Liste + recherche
POST   /api/artistes              → Créer
GET    /api/artistes/[slug]       → Détails
PUT    /api/artistes/[slug]       → Modifier
DELETE /api/artistes/[slug]       → Supprimer
```

### Albums
```
GET    /api/albums                → Liste + filtres
POST   /api/albums                → Créer
GET    /api/albums/[slug]         → Détails
PUT    /api/albums/[slug]         → Modifier
DELETE /api/albums/[slug]         → Supprimer
```

### Chansons
```
GET    /api/chansons              → Liste + filtres
POST   /api/chansons              → Créer
GET    /api/chansons/[slug]       → Détails
PUT    /api/chansons/[slug]       → Modifier
DELETE /api/chansons/[slug]       → Supprimer
```

### Utilisateurs
```
GET    /api/utilisateurs          → Liste
POST   /api/utilisateurs          → Inscription
GET    /api/utilisateurs/[id]     → Profil
PUT    /api/utilisateurs/[id]     → Modifier
DELETE /api/utilisateurs/[id]     → Supprimer
```

### Articles
```
GET    /api/articles              → Liste + recherche
POST   /api/articles              → Créer
GET    /api/articles/[slug]       → Détails
PUT    /api/articles/[slug]       → Modifier
DELETE /api/articles/[slug]       → Supprimer
```

### Commentaires
```
GET    /api/commentaires          → Liste + filtres
POST   /api/commentaires          → Créer
GET    /api/commentaires/[id]     → Détails
PUT    /api/commentaires/[id]     → Modifier
DELETE /api/commentaires/[id]     → Supprimer
```

### Favoris
```
GET    /api/favoris               → Liste utilisateur
POST   /api/favoris               → Ajouter
DELETE /api/favoris               → Retirer
```

### Abonnements
```
GET    /api/abonnements           → Liste
POST   /api/abonnements           → S'abonner
DELETE /api/abonnements           → Se désabonner
```

### Écoutes
```
GET    /api/ecoutes               → Historique
POST   /api/ecoutes               → Enregistrer
```

### Statistiques
```
GET    /api/stats?type=global     → Stats globales
GET    /api/stats?type=artiste    → Stats artiste
GET    /api/stats?type=chanson    → Stats chanson
```

### Événements
```
GET    /api/evenements            → Liste + filtres
POST   /api/evenements            → Créer
GET    /api/evenements/[id]       → Détails
PUT    /api/evenements/[id]       → Modifier
DELETE /api/evenements/[id]       → Supprimer
```

---

## 🔐 Sécurité (À Implémenter)

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT REQUEST                           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Middleware     │
                    │  (Auth Check)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   JWT Verify    │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  Role Check     │
                    │  (admin/user)   │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  API Handler    │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Validation     │
                    │  (Zod Schema)   │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Database       │
                    └─────────────────┘
```

---

## 📦 Structure des Fichiers

```
app/api/
├── artistes/
│   ├── route.ts              # GET, POST
│   └── [slug]/
│       └── route.ts          # GET, PUT, DELETE
│
├── albums/
│   ├── route.ts
│   └── [slug]/
│       └── route.ts
│
├── chansons/
│   ├── route.ts
│   └── [slug]/
│       └── route.ts
│
├── utilisateurs/
│   ├── route.ts
│   └── [id]/
│       └── route.ts
│
├── articles/
│   ├── route.ts
│   └── [slug]/
│       └── route.ts
│
├── commentaires/
│   ├── route.ts
│   └── [id]/
│       └── route.ts
│
├── favoris/
│   └── route.ts              # GET, POST, DELETE
│
├── abonnements/
│   └── route.ts              # GET, POST, DELETE
│
├── ecoutes/
│   └── route.ts              # GET, POST
│
├── stats/
│   └── route.ts              # GET (avec query params)
│
└── evenements/
    ├── route.ts
    └── [id]/
        └── route.ts
```

---

## 🚀 Performance & Optimisation

### Stratégies Actuelles
- ✅ Relations Prisma optimisées avec `include`
- ✅ Compteurs avec `_count`
- ✅ Filtrage côté base de données
- ✅ Gestion d'erreurs complète

### À Implémenter
- [ ] Cache Redis pour statistiques
- [ ] Pagination cursor-based
- [ ] Index sur colonnes recherchées
- [ ] Connection pooling optimisé
- [ ] Rate limiting par IP
- [ ] Compression des réponses

---

## 📈 Évolution Future

```
Phase 1 (Actuelle) ✅
└─> Backend API complet
    └─> 32 endpoints fonctionnels
    └─> Documentation complète

Phase 2 (Prochaine) 🔄
└─> Sécurité
    ├─> NextAuth.js
    ├─> Validation Zod
    └─> Upload fichiers

Phase 3 (Future) 📅
└─> Performance
    ├─> Cache Redis
    ├─> Pagination avancée
    └─> Tests complets

Phase 4 (Long terme) 🌟
└─> Fonctionnalités avancées
    ├─> Recherche full-text
    ├─> Notifications temps réel
    └─> Analytics avancés
```

---

## 🎯 Principes de Design

### RESTful API
- Routes sémantiques
- Méthodes HTTP appropriées
- Codes de statut corrects
- Réponses JSON standardisées

### Séparation des Responsabilités
- Routes → Handlers
- Handlers → Business Logic
- Business Logic → Data Access
- Data Access → Database

### Gestion d'Erreurs
- Try-catch sur tous les endpoints
- Messages d'erreur descriptifs
- Codes HTTP appropriés
- Logging des erreurs

### Type Safety
- TypeScript strict
- Types Prisma générés
- Validation des entrées
- Interfaces définies

---

**Architecture conçue pour la scalabilité et la maintenabilité**

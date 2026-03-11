# Structure du Projet JoeLyrics

## Architecture

```
joe_lyrics/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Layout principal avec Header/Footer
│   ├── page.tsx             # Page d'accueil
│   ├── globals.css          # Styles globaux Tailwind
│   ├── artistes/            # Routes artistes
│   │   ├── page.tsx         # Liste des artistes
│   │   └── [slug]/          # Détail artiste
│   ├── albums/              # Routes albums
│   │   ├── page.tsx         # Liste des albums
│   │   └── [slug]/          # Détail album
│   ├── chansons/            # Routes chansons
│   │   ├── page.tsx         # Liste des chansons
│   │   └── [slug]/          # Détail chanson avec lyrics
│   ├── actualites/          # Articles gospel
│   ├── dashboard/           # Espace utilisateur
│   └── admin/               # Interface admin
│
├── components/              # Composants React
│   ├── layout/             # Composants de layout
│   │   ├── Header.tsx      # Navigation principale
│   │   └── Footer.tsx      # Pied de page
│   ├── ui/                 # Composants UI réutilisables
│   │   ├── Button.tsx      # Bouton stylisé
│   │   └── Card.tsx        # Carte avec variants
│   └── shared/             # Composants métier
│       ├── ArtisteCard.tsx # Carte artiste
│       └── ChansonCard.tsx # Carte chanson
│
├── lib/                    # Utilitaires
│   ├── prisma.ts          # Client Prisma singleton
│   └── utils.ts           # Fonctions utilitaires (cn, slugify)
│
├── types/                  # Types TypeScript
│   └── index.ts           # Types des modèles
│
├── prisma/                 # Base de données
│   ├── schema.prisma      # Schéma de la DB
│   └── migrations/        # Migrations SQL
│
└── public/                 # Assets statiques
```

## Conventions

### Routing
- Routes publiques : `/artistes`, `/albums`, `/chansons`
- Routes dynamiques : `/artistes/[slug]`, `/chansons/[slug]`
- Routes protégées : `/dashboard`, `/admin`

### Composants
- **Layout** : Header, Footer, Navigation
- **UI** : Composants génériques réutilisables
- **Shared** : Composants métier spécifiques

### Styles
- Tailwind CSS pour tous les styles
- Variables CSS personnalisées dans `globals.css`
- Fonction `cn()` pour combiner les classes

### Base de données
- Prisma ORM
- PostgreSQL via Supabase
- Migrations versionnées

## Prochaines étapes

1. ✅ Structure de base créée
2. 🔄 Authentification NextAuth.js
3. ⏳ Pages publiques avec données réelles
4. ⏳ Interface admin CRUD
5. ⏳ Export PDF des lyrics

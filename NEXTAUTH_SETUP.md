# 🔐 Configuration NextAuth - Terminée

## ✅ Ce qui a été configuré

### 1. Installation des Dépendances
```bash
npm install next-auth bcryptjs
npm install -D @types/bcryptjs
```

### 2. Fichiers Créés

#### Configuration NextAuth (`lib/auth.config.ts`)
- Provider Credentials (email/password)
- Adapter Prisma
- Sessions JWT (30 jours)
- Callbacks personnalisés

#### Route API (`app/api/auth/[...nextauth]/route.ts`)
- Handler NextAuth pour GET et POST

#### Middlewares (`lib/auth-middleware.ts`)
- `requireAuth()` - Vérifier l'authentification
- `requireAdmin()` - Vérifier le rôle admin
- `withAuth()` - Wrapper pour protéger les routes
- `withAdmin()` - Wrapper pour les routes admin
- `canModifyResource()` - Vérifier les permissions

#### Utilitaires Mot de Passe (`lib/password.ts`)
- `hashPassword()` - Hasher un mot de passe
- `verifyPassword()` - Vérifier un mot de passe
- `validatePasswordStrength()` - Valider la force

#### Types TypeScript (`types/index.ts`)
- Extension des types NextAuth
- Types User, Session, JWT

### 3. Variables d'Environnement

Ajoutées dans `.env`:
```env
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="PJlBiWpS0DFlOMh6DcfXleMiCjASgzs0IULhnPRnjjE="
```

### 4. Utilisateur Admin Créé

```
Email:        admin@joellyrics.com
Mot de passe: Admin123!
Role:         admin
ID:           1
```

⚠️ **IMPORTANT**: Changez ce mot de passe en production!

---

## 🚀 Utilisation

### Dans une API Route

#### Protéger une route (authentification requise)

```typescript
import { withAuth } from '@/lib/auth-middleware'
import { NextRequest, NextResponse } from 'next/server'

export const POST = withAuth(async (req: NextRequest) => {
  // L'utilisateur est disponible dans req.user
  const user = (req as any).user
  
  // Votre logique ici
  return NextResponse.json({ message: 'Succès', user })
})
```

#### Protéger une route admin

```typescript
import { withAdmin } from '@/lib/auth-middleware'
import { NextRequest, NextResponse } from 'next/server'

export const POST = withAdmin(async (req: NextRequest) => {
  // Seuls les admins peuvent accéder
  const user = (req as any).user
  
  // Votre logique admin ici
  return NextResponse.json({ message: 'Admin access granted' })
})
```

#### Vérification manuelle

```typescript
import { requireAuth, requireAdmin } from '@/lib/auth-middleware'

export async function GET() {
  // Vérifier l'authentification
  const auth = await requireAuth()
  
  if (!auth.authenticated) {
    return NextResponse.json(
      { error: auth.error },
      { status: 401 }
    )
  }
  
  // Utiliser auth.user
  return NextResponse.json({ user: auth.user })
}
```

### Dans un Composant Client

```typescript
'use client'

import { useSession, signIn, signOut } from 'next-auth/react'

export default function MyComponent() {
  const { data: session, status } = useSession()
  
  if (status === 'loading') {
    return <div>Chargement...</div>
  }
  
  if (!session) {
    return (
      <button onClick={() => signIn()}>
        Se connecter
      </button>
    )
  }
  
  return (
    <div>
      <p>Connecté en tant que {session.user.email}</p>
      <p>Rôle: {session.user.role}</p>
      <button onClick={() => signOut()}>
        Se déconnecter
      </button>
    </div>
  )
}
```

### Dans un Composant Serveur

```typescript
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth.config'

export default async function MyPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return <div>Non authentifié</div>
  }
  
  return (
    <div>
      <h1>Bienvenue {session.user.name}</h1>
      <p>Email: {session.user.email}</p>
      <p>Rôle: {session.user.role}</p>
    </div>
  )
}
```

---

## 🔒 Sécurisation des Routes API Existantes

### Exemple: Protéger POST /api/artistes

```typescript
// app/api/artistes/route.ts
import { withAdmin } from '@/lib/auth-middleware'

// Seuls les admins peuvent créer des artistes
export const POST = withAdmin(async (req: NextRequest) => {
  const body = await req.json()
  
  // Créer l'artiste
  const artiste = await prisma.artiste.create({
    data: body
  })
  
  return NextResponse.json(artiste, { status: 201 })
})
```

### Exemple: Protéger DELETE /api/commentaires/[id]

```typescript
// app/api/commentaires/[id]/route.ts
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth()
  
  if (!auth.authenticated) {
    return NextResponse.json(
      { error: 'Non authentifié' },
      { status: 401 }
    )
  }
  
  // Récupérer le commentaire
  const commentaire = await prisma.commentaire.findUnique({
    where: { id_commentaire: parseInt(params.id) }
  })
  
  if (!commentaire) {
    return NextResponse.json(
      { error: 'Commentaire non trouvé' },
      { status: 404 }
    )
  }
  
  // Vérifier les permissions
  const canModify = await canModifyResource(commentaire.id_utilisateur)
  
  if (!canModify) {
    return NextResponse.json(
      { error: 'Accès refusé' },
      { status: 403 }
    )
  }
  
  // Supprimer
  await prisma.commentaire.delete({
    where: { id_commentaire: parseInt(params.id) }
  })
  
  return NextResponse.json({ message: 'Commentaire supprimé' })
}
```

---

## 📝 Scripts Disponibles

```bash
# Créer un utilisateur admin
npm run create:admin

# Tester Supabase Storage (avec auth)
npm run test:supabase
```

---

## 🔐 Sécurité en Production

### 1. Changer le mot de passe admin

```typescript
import { hashPassword } from '@/lib/password'

const newPassword = await hashPassword('VotreNouveauMotDePasse!')

await prisma.utilisateur.update({
  where: { email: 'admin@joellyrics.com' },
  data: { mot_de_passe: newPassword }
})
```

### 2. Générer un nouveau NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

Mettre à jour dans `.env`:
```env
NEXTAUTH_SECRET="votre-nouveau-secret"
```

### 3. Configurer NEXTAUTH_URL pour la production

```env
NEXTAUTH_URL="https://votre-domaine.com"
```

### 4. Activer HTTPS

NextAuth requiert HTTPS en production.

---

## 🧪 Tests

### Test de Connexion

```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@joellyrics.com",
    "password": "Admin123!"
  }'
```

### Test de Session

```bash
curl http://localhost:3000/api/auth/session \
  -H "Cookie: next-auth.session-token=YOUR_TOKEN"
```

---

## 📚 Ressources

- [Documentation NextAuth](https://next-auth.js.org/)
- [Prisma Adapter](https://next-auth.js.org/adapters/prisma)
- [JWT Strategy](https://next-auth.js.org/configuration/options#jwt)

---

**NextAuth configuré et fonctionnel ! 🎉**

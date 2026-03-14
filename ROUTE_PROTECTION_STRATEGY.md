# 🔒 Stratégie de Protection des Routes API

## Règles de Protection

### 🟢 Routes Publiques (Lecture seule)
- GET /api/artistes
- GET /api/artistes/[slug]
- GET /api/albums
- GET /api/albums/[slug]
- GET /api/chansons
- GET /api/chansons/[slug]
- GET /api/articles
- GET /api/articles/[slug]
- GET /api/evenements
- GET /api/evenements/[id]
- GET /api/stats
- GET /api/lyrics/[chansonId]
- GET /api/lyrics/download/[chansonId]

### 🔵 Routes Authentifiées (Utilisateur connecté)
- POST /api/commentaires
- PUT /api/commentaires/[id] (propriétaire ou admin)
- DELETE /api/commentaires/[id] (propriétaire ou admin)
- POST /api/favoris
- DELETE /api/favoris
- POST /api/abonnements
- DELETE /api/abonnements
- POST /api/ecoutes
- GET /api/utilisateurs/[id] (propriétaire ou admin)
- PUT /api/utilisateurs/[id] (propriétaire ou admin)
- DELETE /api/utilisateurs/[id] (propriétaire ou admin)

### 🔴 Routes Admin Uniquement
- POST /api/artistes
- PUT /api/artistes/[slug]
- DELETE /api/artistes/[slug]
- POST /api/albums
- PUT /api/albums/[slug]
- DELETE /api/albums/[slug]
- POST /api/chansons
- PUT /api/chansons/[slug]
- DELETE /api/chansons/[slug]
- POST /api/articles
- PUT /api/articles/[slug]
- DELETE /api/articles/[slug]
- POST /api/evenements
- PUT /api/evenements/[id]
- DELETE /api/evenements/[id]
- POST /api/lyrics/upload
- DELETE /api/lyrics/[chansonId]
- GET /api/utilisateurs (liste complète)
- POST /api/utilisateurs (création admin)

---

## Implémentation

### Routes Admin (POST, PUT, DELETE)

```typescript
import { withAdmin } from '@/lib/auth-middleware'

export const POST = withAdmin(async (req: NextRequest) => {
  // Logique de création
})

export const PUT = withAdmin(async (req: NextRequest, { params }) => {
  // Logique de modification
})

export const DELETE = withAdmin(async (req: NextRequest, { params }) => {
  // Logique de suppression
})
```

### Routes Authentifiées

```typescript
import { withAuth } from '@/lib/auth-middleware'

export const POST = withAuth(async (req: NextRequest) => {
  const user = (req as any).user
  // Logique avec utilisateur authentifié
})
```

### Routes avec Vérification de Propriété

```typescript
import { requireAuth, canModifyResource } from '@/lib/auth-middleware'

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth()
  
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }
  
  // Récupérer la ressource
  const resource = await prisma.commentaire.findUnique({
    where: { id_commentaire: parseInt(params.id) }
  })
  
  if (!resource) {
    return NextResponse.json({ error: 'Non trouvé' }, { status: 404 })
  }
  
  // Vérifier les permissions
  const canModify = await canModifyResource(resource.id_utilisateur)
  
  if (!canModify) {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
  }
  
  // Supprimer
  await prisma.commentaire.delete({
    where: { id_commentaire: parseInt(params.id) }
  })
  
  return NextResponse.json({ message: 'Supprimé' })
}
```

---

## Ordre d'Application

1. ✅ Artistes (POST, PUT, DELETE) - Admin
2. ✅ Albums (POST, PUT, DELETE) - Admin
3. ✅ Chansons (POST, PUT, DELETE) - Admin
4. ✅ Articles (POST, PUT, DELETE) - Admin
5. ✅ Événements (POST, PUT, DELETE) - Admin
6. ✅ Lyrics Upload/Delete - Admin
7. ✅ Commentaires (POST) - Auth, (PUT/DELETE) - Propriétaire/Admin
8. ✅ Favoris (POST, DELETE) - Auth
9. ✅ Abonnements (POST, DELETE) - Auth
10. ✅ Écoutes (POST) - Auth
11. ✅ Utilisateurs (GET liste, POST) - Admin, (GET/PUT/DELETE [id]) - Propriétaire/Admin

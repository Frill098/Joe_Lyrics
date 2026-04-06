# Instructions pour corriger les 3 dernières routes

## Routes à corriger :
1. `app/api/commentaires/[id]/route.ts`
2. `app/api/utilisateurs/[id]/route.ts`
3. `app/api/evenements/[id]/route.ts`
4. `app/api/lyrics/download/[chansonId]/route.ts`

## Changements à faire dans chaque fichier :

### Étape 1 : Remplacer le type params
Chercher toutes les occurrences de :
```typescript
{ params }: { params: { id: string } }
```
ou
```typescript
{ params }: { params: { chansonId: string } }
```

Remplacer par :
```typescript
{ params }: { params: Promise<{ id: string }> }
```
ou
```typescript
{ params }: { params: Promise<{ chansonId: string }> }
```

### Étape 2 : Ajouter await au début de chaque fonction
Juste après le `try {`, ajouter :
```typescript
const { id } = await params
```
ou
```typescript
const { chansonId } = await params
```

### Étape 3 : Remplacer params.id par id
Chercher toutes les utilisations de `params.id` ou `params.chansonId` et les remplacer par `id` ou `chansonId`

## Exemple complet :

### AVANT :
```typescript
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const validation = validateRouteParams({ id: params.id }, idParamSchema)
    // ...
  }
}
```

### APRÈS :
```typescript
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const validation = validateRouteParams({ id }, idParamSchema)
    // ...
  }
}
```

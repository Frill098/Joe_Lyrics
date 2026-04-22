# Fix Next.js 16 Params - Routes restantes à corriger

## ✅ Routes déjà corrigées :
- `app/api/albums/[slug]/route.ts`
- `app/api/chansons/[slug]/route.ts`
- `app/api/artistes/[slug]/route.ts`
- `app/api/articles/[slug]/route.ts`

## ⚠️ Routes à corriger :

### 1. app/api/utilisateurs/[id]/route.ts
Remplacer :
```typescript
{ params }: { params: { id: string } }
```
Par :
```typescript
{ params }: { params: Promise<{ id: string }> }
```
Et ajouter au début de chaque fonction :
```typescript
const { id } = await params
```

### 2. app/api/evenements/[id]/route.ts
Même correction que ci-dessus

### 3. app/api/commentaires/[id]/route.ts
Même correction que ci-dessus

### 4. app/api/lyrics/[chansonId]/route.ts
Remplacer :
```typescript
{ params }: { params: { chansonId: string } }
```
Par :
```typescript
{ params }: { params: Promise<{ chansonId: string }> }
```
Et ajouter :
```typescript
const { chansonId } = await params
```

### 5. app/api/lyrics/download/[chansonId]/route.ts
Même correction que ci-dessus

## Commande pour tester :
```bash
npm run build
```

## Explication :
Dans Next.js 16, les `params` dans les route handlers sont maintenant des Promises pour améliorer les performances. Il faut donc :
1. Changer le type de `{ params: { key: string } }` en `{ params: Promise<{ key: string }> }`
2. Await les params au début de la fonction : `const { key } = await params`
3. Utiliser la valeur extraite dans le reste du code

# Configuration et Utilisation de Zod

## Vue d'ensemble

Zod est configuré pour valider toutes les données entrantes dans l'API. Cela garantit la sécurité, la cohérence et la qualité des données.

## Installation

```bash
npm install zod
```

## Structure des fichiers

- `lib/validations.ts` - Tous les schémas Zod pour chaque entité
- `lib/validation-utils.ts` - Utilitaires pour faciliter la validation dans les routes

## Schémas disponibles

### Utilisateur
- `utilisateurSchema` - Création d'utilisateur (avec validation du mot de passe)
- `utilisateurUpdateSchema` - Mise à jour d'utilisateur (sans mot de passe)
- `utilisateurLoginSchema` - Connexion

### Artiste
- `artisteSchema` - Création/validation complète
- `artisteUpdateSchema` - Mise à jour partielle

### Album
- `albumSchema` - Création/validation complète
- `albumUpdateSchema` - Mise à jour partielle

### Chanson
- `chansonSchema` - Création/validation complète
- `chansonUpdateSchema` - Mise à jour partielle

### Article
- `articleSchema` - Création/validation complète
- `articleUpdateSchema` - Mise à jour partielle

### Événement
- `evenementSchema` - Création/validation complète
- `evenementUpdateSchema` - Mise à jour partielle

### Commentaire
- `commentaireSchema` - Création (doit être lié à une chanson OU un article)
- `commentaireUpdateSchema` - Mise à jour

### Autres
- `favoriSchema` - Ajout de favori
- `abonnementSchema` - Abonnement à un artiste
- `ecouteSchema` - Enregistrement d'écoute
- `lyricsUploadSchema` - Upload de fichier de paroles

## Utilisation dans les routes API

### Exemple basique

```typescript
import { validateRequestBody } from '@/lib/validation-utils';
import { artisteSchema } from '@/lib/validations';
import { apiSuccess, apiError } from '@/lib/api-response';

export async function POST(request: NextRequest) {
  // Validation automatique
  const validation = await validateRequestBody(request, artisteSchema);
  
  // Si la validation échoue, retourner l'erreur
  if (!validation.success) {
    return validation.response;
  }

  // Utiliser les données validées
  const { nom, slug, photo } = validation.data;
  
  // Créer l'entité
  const artiste = await prisma.artiste.create({
    data: { nom, slug, photo }
  });

  return apiSuccess(artiste, 'Artiste créé avec succès', 201);
}
```

### Validation des paramètres de recherche

```typescript
import { validateSearchParams } from '@/lib/validation-utils';
import { z } from 'zod';

const searchSchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  const validation = validateSearchParams(searchParams, searchSchema);
  if (!validation.success) {
    return validation.response;
  }

  const { limit, search } = validation.data;
  // Utiliser les paramètres validés
}
```

### Validation des paramètres de route

```typescript
import { validateRouteParams } from '@/lib/validation-utils';
import { z } from 'zod';

const paramsSchema = z.object({
  slug: z.string().min(1),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const validation = validateRouteParams(params, paramsSchema);
  if (!validation.success) {
    return validation.response;
  }

  const { slug } = validation.data;
  // Utiliser le slug validé
}
```

## Règles de validation

### Mot de passe
- Minimum 8 caractères
- Au moins une majuscule
- Au moins une minuscule
- Au moins un chiffre
- Au moins un caractère spécial

### Slug
- Uniquement lettres minuscules, chiffres et tirets
- Pattern: `^[a-z0-9-]+$`

### Email
- Format email valide

### URLs
- Format URL valide pour les images et fichiers

### Commentaires
- Maximum 1000 caractères
- Doit être lié à une chanson OU un article

### Fichiers de paroles
- Format: `.txt` uniquement
- Taille maximale: 1MB

## Gestion des erreurs

Les erreurs de validation sont automatiquement formatées et retournées avec:
- Status HTTP 400
- Structure JSON avec les erreurs par champ

Exemple de réponse d'erreur:

```json
{
  "error": "Données invalides",
  "details": {
    "nom": ["Le nom est requis"],
    "email": ["Email invalide"],
    "motDePasse": [
      "Le mot de passe doit contenir au moins 8 caractères",
      "Le mot de passe doit contenir au moins une majuscule"
    ]
  }
}
```

## Fonctions utilitaires

### `validateRequest(schema, data)`
Valide des données avec un schéma et retourne le résultat.

### `formatZodErrors(error)`
Formate les erreurs Zod en un objet lisible.

## Avantages

1. **Sécurité** - Validation stricte des données entrantes
2. **Type-safety** - TypeScript infère automatiquement les types
3. **Messages d'erreur clairs** - Messages personnalisés en français
4. **Réutilisabilité** - Schémas centralisés et réutilisables
5. **Maintenance** - Un seul endroit pour gérer toutes les validations

## Prochaines étapes

Pour appliquer Zod à toutes les routes:

1. Importer les schémas appropriés dans chaque route
2. Utiliser `validateRequestBody()` pour valider les données POST/PUT
3. Utiliser `validateSearchParams()` pour valider les query params
4. Utiliser `validateRouteParams()` pour valider les paramètres de route
5. Remplacer les validations manuelles par les validations Zod

## Exemple complet

Voir `app/api/artistes/route.ts` pour un exemple d'implémentation complète.

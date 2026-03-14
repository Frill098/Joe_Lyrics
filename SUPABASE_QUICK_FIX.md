# 🔧 Fix Rapide - Supabase Storage

## Problème Actuel

Les buckets Supabase existent mais les policies RLS ne sont pas configurées, ce qui empêche les uploads.

## Solution en 3 Étapes

### 1. Ouvrir Supabase SQL Editor

1. Aller sur [https://supabase.com](https://supabase.com)
2. Se connecter à votre compte
3. Ouvrir votre projet: `erzyxlywfahzjemeovdq`
4. Cliquer sur **SQL Editor** dans le menu de gauche

### 2. Exécuter le Script SQL

1. Cliquer sur **New query**
2. Copier tout le contenu du fichier `scripts/setup-supabase-policies.sql`
3. Coller dans l'éditeur SQL
4. Cliquer sur **Run** (ou appuyer sur Ctrl+Enter)

### 3. Tester la Configuration

```bash
npm run test:supabase
```

Vous devriez voir tous les tests passer ✅

---

## Alternative: Policies Simplifiées (Pour Tests)

Si vous voulez juste tester rapidement sans authentification, exécutez ce SQL:

```sql
-- ATTENTION: Ces policies permettent l'upload sans authentification
-- À utiliser UNIQUEMENT pour les tests en développement

-- Lyrics
CREATE POLICY "Public access for lyrics"
ON storage.objects
USING (bucket_id = 'lyrics');

-- Covers
CREATE POLICY "Public access for covers"
ON storage.objects
USING (bucket_id = 'covers');

-- Photos
CREATE POLICY "Public access for photos"
ON storage.objects
USING (bucket_id = 'photos');

-- Affiches
CREATE POLICY "Public access for affiches"
ON storage.objects
USING (bucket_id = 'affiches');
```

⚠️ **IMPORTANT**: Ces policies permettent à n'importe qui d'uploader des fichiers. À utiliser uniquement en développement !

---

## Vérification

Après avoir exécuté les policies, testez:

```bash
# Test complet
npm run test:supabase

# Résultat attendu:
# ✅ Connexion Supabase
# ✅ Bucket lyrics
# ✅ Bucket covers
# ✅ Bucket photos
# ✅ Bucket affiches
# ✅ Upload fichier
# ✅ URL publique
# ✅ Liste fichiers
# ✅ Téléchargement
# ✅ Permissions
# ✅ Suppression
```

---

## En Cas de Problème

### Erreur: "Policy already exists"

Les policies existent déjà. Supprimez-les d'abord:

```sql
DROP POLICY IF EXISTS "Public read access for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for lyrics" ON storage.objects;
-- etc...
```

Puis réexécutez le script complet.

### Erreur: "Permission denied"

Vérifiez que vous utilisez bien la **Service Role Key** dans votre `.env`:

```env
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIs..."
```

---

## Prochaines Étapes

Une fois les tests passés:

1. ✅ Tester l'upload de lyrics via l'interface admin
2. ✅ Tester l'upload d'images (covers, photos, affiches)
3. ✅ Vérifier la synchronisation des paroles avec YouTube
4. 🔐 Implémenter l'authentification NextAuth
5. 🔒 Sécuriser les policies pour la production

---

**Besoin d'aide ?** Consultez `SUPABASE_SETUP.md` pour plus de détails.

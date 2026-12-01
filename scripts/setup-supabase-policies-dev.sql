-- ⛔ OBSOLÈTE ET DANGEREUX : ouvre l'écriture/suppression à anon. Utiliser scripts/supabase-storage-policies-prod.sql (SEC-03).

-- Script SQL pour configurer les policies RLS Supabase Storage
-- VERSION DÉVELOPPEMENT (sans authentification requise)
-- ⚠️ À REMPLACER par des policies sécurisées en production

-- Supprimer les anciennes policies si elles existent
DROP POLICY IF EXISTS "Public read access for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Public access for lyrics" ON storage.objects;

DROP POLICY IF EXISTS "Public read access for covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update for covers" ON storage.objects;
DROP POLICY IF EXISTS "Public access for covers" ON storage.objects;

DROP POLICY IF EXISTS "Public read access for photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update for photos" ON storage.objects;
DROP POLICY IF EXISTS "Public access for photos" ON storage.objects;

DROP POLICY IF EXISTS "Public read access for affiches" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for affiches" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for affiches" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update for affiches" ON storage.objects;
DROP POLICY IF EXISTS "Public access for affiches" ON storage.objects;

-- ============================================================================
-- POLICIES DÉVELOPPEMENT (ACCÈS PUBLIC COMPLET)
-- ⚠️ Ces policies permettent à n'importe qui de lire, écrire et supprimer
-- ⚠️ À utiliser UNIQUEMENT en développement
-- ============================================================================

-- Bucket lyrics
CREATE POLICY "Dev full access for lyrics"
ON storage.objects
FOR ALL
USING (bucket_id = 'lyrics')
WITH CHECK (bucket_id = 'lyrics');

-- Bucket covers
CREATE POLICY "Dev full access for covers"
ON storage.objects
FOR ALL
USING (bucket_id = 'covers')
WITH CHECK (bucket_id = 'covers');

-- Bucket photos
CREATE POLICY "Dev full access for photos"
ON storage.objects
FOR ALL
USING (bucket_id = 'photos')
WITH CHECK (bucket_id = 'photos');

-- Bucket affiches
CREATE POLICY "Dev full access for affiches"
ON storage.objects
FOR ALL
USING (bucket_id = 'affiches')
WITH CHECK (bucket_id = 'affiches');

-- ============================================================================
-- VÉRIFICATION
-- ============================================================================

-- Lister toutes les policies créées
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'objects'
ORDER BY policyname;

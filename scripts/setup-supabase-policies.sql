-- ⛔ OBSOLÈTE ET DANGEREUX : ouvre l'écriture/suppression à anon. Utiliser scripts/supabase-storage-policies-prod.sql (SEC-03).

-- Script SQL pour configurer les policies RLS Supabase Storage
-- À exécuter dans Supabase SQL Editor

-- Supprimer les anciennes policies si elles existent
DROP POLICY IF EXISTS "Public read access for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for lyrics" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for covers" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for covers" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for photos" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for affiches" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for affiches" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete for affiches" ON storage.objects;

-- Policies pour le bucket lyrics
CREATE POLICY "Public read access for lyrics"
ON storage.objects FOR SELECT
USING (bucket_id = 'lyrics');

CREATE POLICY "Authenticated upload for lyrics"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'lyrics');

CREATE POLICY "Authenticated delete for lyrics"
ON storage.objects FOR DELETE
USING (bucket_id = 'lyrics');

CREATE POLICY "Authenticated update for lyrics"
ON storage.objects FOR UPDATE
USING (bucket_id = 'lyrics');

-- Policies pour le bucket covers
CREATE POLICY "Public read access for covers"
ON storage.objects FOR SELECT
USING (bucket_id = 'covers');

CREATE POLICY "Authenticated upload for covers"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'covers');

CREATE POLICY "Authenticated delete for covers"
ON storage.objects FOR DELETE
USING (bucket_id = 'covers');

CREATE POLICY "Authenticated update for covers"
ON storage.objects FOR UPDATE
USING (bucket_id = 'covers');

-- Policies pour le bucket photos
CREATE POLICY "Public read access for photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'photos');

CREATE POLICY "Authenticated upload for photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'photos');

CREATE POLICY "Authenticated delete for photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'photos');

CREATE POLICY "Authenticated update for photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'photos');

-- Policies pour le bucket affiches
CREATE POLICY "Public read access for affiches"
ON storage.objects FOR SELECT
USING (bucket_id = 'affiches');

CREATE POLICY "Authenticated upload for affiches"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'affiches');

CREATE POLICY "Authenticated delete for affiches"
ON storage.objects FOR DELETE
USING (bucket_id = 'affiches');

CREATE POLICY "Authenticated update for affiches"
ON storage.objects FOR UPDATE
USING (bucket_id = 'affiches');

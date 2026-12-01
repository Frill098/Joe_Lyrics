-- JoeLyrics — règles Supabase Storage PRODUCTION (SEC-03)
-- À exécuter par un humain dans Supabase > SQL Editor : d'abord sur le projet de dev, puis sur la prod.
--
-- Principe : lecture publique seule. Plus aucune écriture/suppression pour anon ni authenticated.
-- Les envois passent par POST/DELETE /api/uploads (clé service_role côté serveur, qui contourne RLS).
-- Prérequis : variable SUPABASE_SERVICE_ROLE_KEY renseignée sur Vercel (et jamais préfixée NEXT_PUBLIC_).

-- 1. Supprimer TOUTES les règles existantes sur les objets de ces buckets (anciens scripts compris)
DO $$
DECLARE p record;
BEGIN
  FOR p IN
    SELECT policyname FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', p.policyname);
  END LOOP;
END $$;

-- 2. Lecture publique uniquement, limitée aux buckets du site
CREATE POLICY "joelyrics_public_read"
ON storage.objects FOR SELECT
USING (bucket_id IN ('covers', 'photos', 'affiches', 'chanson-images', 'article-images', 'avatars', 'lyrics'));

-- 3. Limites par bucket : images uniquement, 2 Mo (aligné sur lib/upload-config.ts)
UPDATE storage.buckets
SET public = true,
    file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id IN ('covers', 'photos', 'affiches', 'chanson-images', 'article-images', 'avatars');

-- Le bucket « lyrics » n'est plus écrit depuis le navigateur ; il garde sa lecture publique.
-- Si vous l'utilisez encore pour des fichiers de paroles, ajoutez ses types MIME ici.

-- 4. Vérification (doit renvoyer UNE seule ligne : joelyrics_public_read / SELECT)
SELECT policyname, cmd FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects';

-- 5. Test depuis l'extérieur (remplacer <URL> et <ANON_KEY>) — doit renvoyer 400/401/403, JAMAIS 200 :
--   curl -i -X POST "<URL>/storage/v1/object/covers/test.png" \
--     -H "apikey: <ANON_KEY>" -H "Authorization: Bearer <ANON_KEY>" \
--     -H "Content-Type: image/png" --data-binary "x"

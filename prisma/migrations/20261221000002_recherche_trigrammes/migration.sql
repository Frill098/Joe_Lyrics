-- DB-11 : recherche du catalogue indexable (extension pg_trgm + index GIN).
--
-- La recherche utilise `contains`, traduit par ILIKE '%terme%'. Un index B-tree classique
-- ne sert à rien pour un motif commençant par '%' : PostgreSQL parcourt toute la table.
-- Les index trigrammes (GIN + gin_trgm_ops) rendent ces recherches indexables.
--
-- Ajout d'extension et d'index seulement : aucune donnée n'est modifiée.
-- Pas de CONCURRENTLY : PostgreSQL l'interdit dans une transaction, et Prisma enveloppe
-- chaque migration dans une transaction.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Titres des chansons (recherche principale)
CREATE INDEX "chanson_titre_trgm_idx" ON "chanson" USING gin ("titre" gin_trgm_ops);

-- Titres des albums
CREATE INDEX "album_titre_trgm_idx" ON "album" USING gin ("titre" gin_trgm_ops);

-- Noms des artistes (recherche directe et par artiste d'une chanson)
CREATE INDEX "artiste_nom_trgm_idx" ON "artiste" USING gin ("nom" gin_trgm_ops);

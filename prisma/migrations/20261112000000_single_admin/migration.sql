-- Règle métier : un seul administrateur sur la plateforme.
-- Implémentée par un trigger (non géré par le schéma Prisma, donc pas de dérive de migration).

-- 1. Refuser d'appliquer la règle si la base contient déjà plusieurs admins :
--    il faut d'abord choisir l'admin à conserver (voir docs/RAPPORT).
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM "utilisateur" WHERE "role" = 'admin') > 1 THEN
    RAISE EXCEPTION 'Plusieurs administrateurs existent : rétrogradez-en avant d''appliquer cette migration';
  END IF;
END $$;

-- 2. Trigger : toute insertion / modification qui créerait un second admin est refusée.
CREATE OR REPLACE FUNCTION joelyrics_un_seul_admin() RETURNS trigger AS $$
BEGIN
  IF NEW."role" = 'admin' THEN
    -- Sérialise les promotions concurrentes
    PERFORM pg_advisory_xact_lock(724001);
    IF EXISTS (
      SELECT 1 FROM "utilisateur"
      WHERE "role" = 'admin' AND "id_utilisateur" <> NEW."id_utilisateur"
    ) THEN
      RAISE EXCEPTION 'Un seul administrateur est autorisé sur la plateforme'
        USING ERRCODE = 'unique_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_un_seul_admin ON "utilisateur";
CREATE TRIGGER trg_un_seul_admin
  BEFORE INSERT OR UPDATE OF "role" ON "utilisateur"
  FOR EACH ROW EXECUTE FUNCTION joelyrics_un_seul_admin();

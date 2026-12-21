-- DB-04 : unicité des favoris et des abonnements.
--
-- En deux temps, l'ordre est essentiel : poser la contrainte avant le dédoublonnage
-- ferait échouer la migration sur toute base contenant déjà des doublons.
--
-- Règle de dédoublonnage : on garde la ligne la PLUS ANCIENNE (id le plus petit),
-- celle qui porte la vraie date d'ajout de l'utilisateur.

-- 1. Favoris en double : (utilisateur, type, cible)
DELETE FROM "favori" a
  USING "favori" b
WHERE a."id_favori" > b."id_favori"
  AND a."id_utilisateur" = b."id_utilisateur"
  AND a."type_cible"     = b."type_cible"
  AND a."id_cible"       = b."id_cible";

-- 2. Abonnements en double : (utilisateur, artiste)
DELETE FROM "abonnement" a
  USING "abonnement" b
WHERE a."id_abonnement" > b."id_abonnement"
  AND a."id_utilisateur" = b."id_utilisateur"
  AND a."id_artiste"     = b."id_artiste";

-- 3. Contraintes, une fois les doublons retirés
CREATE UNIQUE INDEX "favori_id_utilisateur_type_cible_id_cible_key"
  ON "favori" ("id_utilisateur", "type_cible", "id_cible");

CREATE UNIQUE INDEX "abonnement_id_utilisateur_id_artiste_key"
  ON "abonnement" ("id_utilisateur", "id_artiste");

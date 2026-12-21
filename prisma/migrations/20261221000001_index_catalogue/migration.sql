-- DB-05 : index sur les clés étrangères et les colonnes de tri du catalogue.
--
-- PostgreSQL ne crée pas d'index sur les clés étrangères. Sans eux, la table `ecoute`
-- (la plus volumineuse à terme) est parcourue entièrement à chaque tri par popularité.
--
-- Ajout d'index seulement : aucune colonne, contrainte ou donnée n'est touchée.
-- La création en arrière-plan n'est pas utilisable ici : PostgreSQL l'interdit à
-- l'intérieur d'une transaction, et Prisma enveloppe chaque migration dans une
-- transaction. Sur une grosse table, prévoir un court verrou en écriture.

-- Chanson : filtres par artiste, par album, et séparation singles / titres d'album
CREATE INDEX "chanson_id_artiste_idx" ON "chanson" ("id_artiste");
CREATE INDEX "chanson_id_album_idx" ON "chanson" ("id_album");
CREATE INDEX "chanson_est_single_idx" ON "chanson" ("est_single");

-- Album : liste des albums d'un artiste
CREATE INDEX "album_id_artiste_idx" ON "album" ("id_artiste");

-- Commentaire : fil d'une chanson (du plus récent) et commentaires d'un utilisateur
CREATE INDEX "commentaire_id_chanson_date_commentaire_idx" ON "commentaire" ("id_chanson", "date_commentaire");
CREATE INDEX "commentaire_id_utilisateur_idx" ON "commentaire" ("id_utilisateur");

-- Ecoute : tri par popularité, historique d'un utilisateur, statistiques par période
CREATE INDEX "ecoute_id_chanson_idx" ON "ecoute" ("id_chanson");
CREATE INDEX "ecoute_id_utilisateur_date_ecoute_idx" ON "ecoute" ("id_utilisateur", "date_ecoute");
CREATE INDEX "ecoute_date_ecoute_idx" ON "ecoute" ("date_ecoute");

-- Article : actualités par date de publication
CREATE INDEX "article_date_publication_idx" ON "article" ("date_publication");

-- Abonnement : abonnés d'un artiste (notifications de nouveauté)
CREATE INDEX "abonnement_id_artiste_idx" ON "abonnement" ("id_artiste");

-- Playlists
CREATE INDEX "playlist_id_utilisateur_idx" ON "playlist" ("id_utilisateur");
CREATE INDEX "playlist_chanson_id_chanson_idx" ON "playlist_chanson" ("id_chanson");

-- Evenement : agenda par date
CREATE INDEX "evenement_date_evenement_idx" ON "evenement" ("date_evenement");

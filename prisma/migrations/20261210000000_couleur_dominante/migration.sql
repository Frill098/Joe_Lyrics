-- Refonte UI, Lot 5 : couleur dominante des pochettes (fond teinté de la page chanson et du lecteur).
-- Ajout seul (colonne facultative ; la pochette d'une chanson est celle de son album) : aucune donnée existante modifiée.

-- AlterTable
ALTER TABLE "album" ADD COLUMN     "couleur_dominante" TEXT;

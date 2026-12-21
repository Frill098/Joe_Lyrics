-- Refonte UI, Lot 4 : moments où un chant est chanté (collections de l'accueil).
-- Ajout seul (type + colonne avec valeur par défaut) : aucune donnée existante modifiée.

-- CreateEnum
CREATE TYPE "Moment" AS ENUM ('louange', 'adoration', 'culte_dimanche', 'mariage', 'veillee', 'obseques');

-- AlterTable
ALTER TABLE "chanson" ADD COLUMN     "moments" "Moment"[] DEFAULT ARRAY[]::"Moment"[];

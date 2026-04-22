-- AlterEnum
ALTER TYPE "TypeCible" ADD VALUE 'album';

-- AlterTable
ALTER TABLE "artiste" ADD COLUMN     "genres" TEXT[] DEFAULT ARRAY[]::TEXT[];

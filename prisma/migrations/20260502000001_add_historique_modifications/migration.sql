-- CreateEnum
CREATE TYPE "ActionType" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- CreateEnum
CREATE TYPE "EntiteType" AS ENUM ('artiste', 'chanson', 'album', 'article', 'utilisateur', 'evenement');

-- CreateTable
CREATE TABLE "historique_modification" (
    "id_historique" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "action" "ActionType" NOT NULL,
    "entite" "EntiteType" NOT NULL,
    "id_entite" INTEGER NOT NULL,
    "nom_entite" TEXT NOT NULL,
    "details" JSONB,
    "date_action" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historique_modification_pkey" PRIMARY KEY ("id_historique")
);

-- CreateIndex
CREATE INDEX "historique_modification_entite_id_entite_idx" ON "historique_modification"("entite", "id_entite");

-- CreateIndex
CREATE INDEX "historique_modification_id_utilisateur_idx" ON "historique_modification"("id_utilisateur");

-- CreateIndex
CREATE INDEX "historique_modification_date_action_idx" ON "historique_modification"("date_action");

-- AddForeignKey
ALTER TABLE "historique_modification" ADD CONSTRAINT "historique_modification_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

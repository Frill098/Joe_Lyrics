-- CreateEnum
CREATE TYPE "TypeNotification" AS ENUM ('NOUVEL_ALBUM', 'NOUVELLE_CHANSON', 'NOUVEL_EVENEMENT', 'NOUVEAU_COMMENTAIRE', 'SYSTEME');

-- CreateTable
CREATE TABLE "notification" (
    "id_notification" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "type" "TypeNotification" NOT NULL,
    "titre" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "lien" TEXT,
    "lu" BOOLEAN NOT NULL DEFAULT false,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id_notification")
);

-- CreateIndex
CREATE INDEX "notification_id_utilisateur_idx" ON "notification"("id_utilisateur");

-- CreateIndex
CREATE INDEX "notification_lu_idx" ON "notification"("lu");

-- CreateIndex
CREATE INDEX "notification_date_creation_idx" ON "notification"("date_creation");

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

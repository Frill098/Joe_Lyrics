-- AlterTable
ALTER TABLE "article" ADD COLUMN     "image_url" TEXT;

-- AlterTable
ALTER TABLE "chanson" ADD COLUMN     "duree" TEXT,
ADD COLUMN     "image_url" TEXT;

-- AlterTable
ALTER TABLE "utilisateur" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "photo_profil" TEXT;

-- CreateTable
CREATE TABLE "playlist" (
    "id_playlist" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "est_publique" BOOLEAN NOT NULL DEFAULT false,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "playlist_pkey" PRIMARY KEY ("id_playlist")
);

-- CreateTable
CREATE TABLE "playlist_chanson" (
    "id" SERIAL NOT NULL,
    "id_playlist" INTEGER NOT NULL,
    "id_chanson" INTEGER NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "date_ajout" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "playlist_chanson_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "playlist_chanson_id_playlist_id_chanson_key" ON "playlist_chanson"("id_playlist", "id_chanson");

-- AddForeignKey
ALTER TABLE "playlist" ADD CONSTRAINT "playlist_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "playlist_chanson" ADD CONSTRAINT "playlist_chanson_id_playlist_fkey" FOREIGN KEY ("id_playlist") REFERENCES "playlist"("id_playlist") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "playlist_chanson" ADD CONSTRAINT "playlist_chanson_id_chanson_fkey" FOREIGN KEY ("id_chanson") REFERENCES "chanson"("id_chanson") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('admin', 'user');

-- CreateEnum
CREATE TYPE "TypeCible" AS ENUM ('chanson', 'artiste');

-- CreateTable
CREATE TABLE "artiste" (
    "id_artiste" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "photo" TEXT,
    "biographie" TEXT,
    "liens_sociaux" JSONB,

    CONSTRAINT "artiste_pkey" PRIMARY KEY ("id_artiste")
);

-- CreateTable
CREATE TABLE "album" (
    "id_album" SERIAL NOT NULL,
    "id_artiste" INTEGER NOT NULL,
    "titre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "annee_sortie" INTEGER NOT NULL,
    "couverture" TEXT,
    "description" TEXT,

    CONSTRAINT "album_pkey" PRIMARY KEY ("id_album")
);

-- CreateTable
CREATE TABLE "chanson" (
    "id_chanson" SERIAL NOT NULL,
    "id_artiste" INTEGER NOT NULL,
    "id_album" INTEGER,
    "titre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "youtube_url" TEXT,
    "lyrics_synchronises" TEXT,
    "est_single" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "chanson_pkey" PRIMARY KEY ("id_chanson")
);

-- CreateTable
CREATE TABLE "utilisateur" (
    "id_utilisateur" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mot_de_passe" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'user',
    "date_inscription" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id_utilisateur")
);

-- CreateTable
CREATE TABLE "commentaire" (
    "id_commentaire" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "id_chanson" INTEGER NOT NULL,
    "contenu" TEXT NOT NULL,
    "date_commentaire" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "commentaire_pkey" PRIMARY KEY ("id_commentaire")
);

-- CreateTable
CREATE TABLE "ecoute" (
    "id_ecoute" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "id_chanson" INTEGER NOT NULL,
    "date_ecoute" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ecoute_pkey" PRIMARY KEY ("id_ecoute")
);

-- CreateTable
CREATE TABLE "article" (
    "id_article" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "titre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "date_publication" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "article_pkey" PRIMARY KEY ("id_article")
);

-- CreateTable
CREATE TABLE "favori" (
    "id_favori" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "id_cible" INTEGER NOT NULL,
    "type_cible" "TypeCible" NOT NULL,
    "date_ajout" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favori_pkey" PRIMARY KEY ("id_favori")
);

-- CreateTable
CREATE TABLE "abonnement" (
    "id_abonnement" SERIAL NOT NULL,
    "id_utilisateur" INTEGER NOT NULL,
    "id_artiste" INTEGER NOT NULL,
    "date_abonnement" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "abonnement_pkey" PRIMARY KEY ("id_abonnement")
);

-- CreateTable
CREATE TABLE "evenement" (
    "id_evenement" SERIAL NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "date_evenement" TIMESTAMP(3) NOT NULL,
    "lieu" TEXT NOT NULL,
    "affiche" TEXT,

    CONSTRAINT "evenement_pkey" PRIMARY KEY ("id_evenement")
);

-- CreateTable
CREATE TABLE "_ArtisteToEvenement" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ArtisteToEvenement_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "artiste_slug_key" ON "artiste"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "album_slug_key" ON "album"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "chanson_slug_key" ON "chanson"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "article_slug_key" ON "article"("slug");

-- CreateIndex
CREATE INDEX "_ArtisteToEvenement_B_index" ON "_ArtisteToEvenement"("B");

-- AddForeignKey
ALTER TABLE "album" ADD CONSTRAINT "album_id_artiste_fkey" FOREIGN KEY ("id_artiste") REFERENCES "artiste"("id_artiste") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chanson" ADD CONSTRAINT "chanson_id_artiste_fkey" FOREIGN KEY ("id_artiste") REFERENCES "artiste"("id_artiste") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chanson" ADD CONSTRAINT "chanson_id_album_fkey" FOREIGN KEY ("id_album") REFERENCES "album"("id_album") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commentaire" ADD CONSTRAINT "commentaire_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commentaire" ADD CONSTRAINT "commentaire_id_chanson_fkey" FOREIGN KEY ("id_chanson") REFERENCES "chanson"("id_chanson") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoute" ADD CONSTRAINT "ecoute_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ecoute" ADD CONSTRAINT "ecoute_id_chanson_fkey" FOREIGN KEY ("id_chanson") REFERENCES "chanson"("id_chanson") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article" ADD CONSTRAINT "article_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favori" ADD CONSTRAINT "favori_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abonnement" ADD CONSTRAINT "abonnement_id_utilisateur_fkey" FOREIGN KEY ("id_utilisateur") REFERENCES "utilisateur"("id_utilisateur") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abonnement" ADD CONSTRAINT "abonnement_id_artiste_fkey" FOREIGN KEY ("id_artiste") REFERENCES "artiste"("id_artiste") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ArtisteToEvenement" ADD CONSTRAINT "_ArtisteToEvenement_A_fkey" FOREIGN KEY ("A") REFERENCES "artiste"("id_artiste") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ArtisteToEvenement" ADD CONSTRAINT "_ArtisteToEvenement_B_fkey" FOREIGN KEY ("B") REFERENCES "evenement"("id_evenement") ON DELETE CASCADE ON UPDATE CASCADE;

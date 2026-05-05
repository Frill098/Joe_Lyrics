-- CreateTable
CREATE TABLE "parametre" (
    "id_parametre" SERIAL NOT NULL,
    "cle" TEXT NOT NULL,
    "valeur" TEXT NOT NULL,
    "label" TEXT,
    "groupe" TEXT NOT NULL DEFAULT 'general',
    "description" TEXT,
    "date_maj" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "parametre_pkey" PRIMARY KEY ("id_parametre")
);

-- CreateIndex
CREATE UNIQUE INDEX "parametre_cle_key" ON "parametre"("cle");

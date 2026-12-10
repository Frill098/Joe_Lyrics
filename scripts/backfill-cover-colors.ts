/**
 * Calcule la couleur dominante des couvertures d'album déjà en ligne (refonte UI, UI-24).
 *
 * Simulation (aucune écriture) :  npx tsx --conditions react-server scripts/backfill-cover-colors.ts
 * Application :                   npx tsx --conditions react-server scripts/backfill-cover-colors.ts --apply
 *
 * --conditions react-server : lib/cover-color est réservé au serveur (import 'server-only').
 * Ne traite que les albums sans couleur : peut être relancé sans risque.
 */
import { PrismaClient } from '@prisma/client'
import { computeCoverColor } from '../lib/cover-color'
import { backfillCoverColors } from '../lib/cover-backfill'

async function main() {
  const apply = process.argv.includes('--apply')
  const prisma = new PrismaClient()
  try {
    console.log(apply ? 'Mode application : les couleurs seront enregistrées.' : 'Simulation : aucune écriture (ajouter --apply pour enregistrer).')
    const report = await backfillCoverColors(
      {
        findAlbums: async () =>
          (await prisma.album.findMany({
            where: { couverture: { not: null }, couleur_dominante: null },
            select: { id_album: true, titre: true, couverture: true },
            orderBy: { id_album: 'asc' },
          })).flatMap(a => (a.couverture ? [{ id_album: a.id_album, titre: a.titre, couverture: a.couverture }] : [])),
        computeColor: url => computeCoverColor(url),
        saveColor: async (id, color) => {
          await prisma.album.update({ where: { id_album: id }, data: { couleur_dominante: color } })
        },
        log: message => console.log(message),
      },
      apply
    )
    console.log(`Albums à traiter : ${report.total} · couleurs calculées : ${report.computed} · échecs : ${report.failed} · enregistrées : ${report.written}`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch(error => {
  console.error('Rattrapage interrompu :', error)
  process.exit(1)
})

import 'server-only'
import { prisma } from '@/lib/prisma'
import { chansonListSelect, type ChansonListItem } from '@/lib/data/chanson-list'

const RECENT_LIMIT = 6
/** Écoutes lues pour en extraire RECENT_LIMIT chansons distinctes */
const LISTENS_SCANNED = 40

/** Dernières chansons écoutées par l'utilisateur (section « Reprendre » de l'accueil), sans doublon */
export async function getRecentlyPlayed(userId: number): Promise<ChansonListItem[]> {
  const ecoutes = await prisma.ecoute.findMany({
    where: { id_utilisateur: userId },
    orderBy: { date_ecoute: 'desc' },
    take: LISTENS_SCANNED,
    select: { chanson: { select: chansonListSelect } },
  })
  const seen = new Set<number>()
  const result: ChansonListItem[] = []
  for (const { chanson } of ecoutes) {
    if (seen.has(chanson.id_chanson)) continue
    seen.add(chanson.id_chanson)
    result.push(chanson)
    if (result.length === RECENT_LIMIT) break
  }
  return result
}

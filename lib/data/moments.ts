import 'server-only'
import type { Moment } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { chansonListSelect, type ChansonListItem } from '@/lib/data/chanson-list'

/** Plafond d'une page de moment (le catalogue reste modeste ; pagination à prévoir au-delà) */
const MOMENT_PAGE_LIMIT = 200

/** Chants d'un moment, par ordre alphabétique */
export async function getChansonsByMoment(moment: Moment): Promise<ChansonListItem[]> {
  return prisma.chanson.findMany({
    where: { moments: { has: moment } },
    select: chansonListSelect,
    orderBy: { titre: 'asc' },
    take: MOMENT_PAGE_LIMIT,
  })
}

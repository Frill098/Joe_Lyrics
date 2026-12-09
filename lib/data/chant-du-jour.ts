import 'server-only'
import { prisma } from '@/lib/prisma'
import { readStoredLyrics } from '@/lib/lyrics-parser'
import { chansonListSelect, type ChansonListItem } from '@/lib/data/chanson-list'

/** Clé du paramètre (table parametre) qui contient le slug du chant choisi par l'admin */
export const CHANT_DU_JOUR_KEY = 'chant_du_jour'

const MS_PER_DAY = 86_400_000
/** Bénin : UTC+1 toute l'année (pas d'heure d'été) */
const BENIN_UTC_OFFSET_MS = 3_600_000
const EXTRACT_LINES = 2

export interface ChantDuJour {
  chanson: ChansonListItem
  /** Premières lignes des paroles (vide si pas de paroles) */
  extrait: string[]
  choisiParAdmin: boolean
}

/** Numéro du jour au Bénin : change à minuit heure de Cotonou */
export function beninDayNumber(date: Date): number {
  return Math.floor((date.getTime() + BENIN_UTC_OFFSET_MS) / MS_PER_DAY)
}

const select = { ...chansonListSelect, lyrics_synchronises: true } as const
type ChansonWithLyrics = ChansonListItem & { lyrics_synchronises: string | null }

function toChantDuJour({ lyrics_synchronises, ...chanson }: ChansonWithLyrics, choisiParAdmin: boolean): ChantDuJour {
  const extrait = readStoredLyrics(lyrics_synchronises)
    .map(line => line.text.trim())
    .filter(Boolean)
    .slice(0, EXTRACT_LINES)
  return { chanson, extrait, choisiParAdmin }
}

/**
 * Chant du jour : celui choisi par l'admin s'il existe encore, sinon un chant tiré au sort
 * de façon stable pour la journée (le même pour tous), de préférence avec des paroles.
 * null si le catalogue est vide.
 */
export async function getChantDuJour(now: Date = new Date()): Promise<ChantDuJour | null> {
  const parametre = await prisma.parametre.findUnique({ where: { cle: CHANT_DU_JOUR_KEY } })
  if (parametre?.valeur) {
    const choisi = await prisma.chanson.findUnique({ where: { slug: parametre.valeur }, select })
    if (choisi) return toChantDuJour(choisi, true)
  }

  const avecParoles = { lyrics_synchronises: { not: null } }
  const nbAvecParoles = await prisma.chanson.count({ where: avecParoles })
  const where = nbAvecParoles > 0 ? avecParoles : {}
  const total = nbAvecParoles > 0 ? nbAvecParoles : await prisma.chanson.count()
  if (total === 0) return null

  const tire = await prisma.chanson.findFirst({
    where,
    select,
    orderBy: { id_chanson: 'asc' },
    skip: beninDayNumber(now) % total,
  })
  return tire ? toChantDuJour(tire, false) : null
}

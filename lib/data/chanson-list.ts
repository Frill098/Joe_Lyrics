/** Chanson telle qu'affichée dans les listes (artiste garanti par la requête) */
export interface ChansonListItem {
  id_chanson: number
  slug: string
  titre: string
  duree: string | null
  image_url: string | null
  youtube_url: string | null
  artiste: { nom: string; slug: string }
  album: { titre: string; couverture: string | null } | null
}

/** Champs Prisma correspondant à ChansonListItem (pas de paroles : réponses légères) */
export const chansonListSelect = {
  id_chanson: true,
  slug: true,
  titre: true,
  duree: true,
  image_url: true,
  youtube_url: true,
  artiste: { select: { nom: true, slug: true } },
  album: { select: { titre: true, couverture: true } },
} as const

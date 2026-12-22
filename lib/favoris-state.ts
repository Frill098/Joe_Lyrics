/**
 * État partagé des favoris (BUG-18) — logique pure, sans React.
 *
 * Avant, chaque FavoriteButton chargeait la liste complète des favoris de l'utilisateur
 * pour savoir si un seul élément s'y trouvait, et GlobalMusicBar refaisait sa propre requête
 * à chaque changement de piste. Deux sources de vérité, et autant de requêtes que de boutons.
 */

export type FavoriType = 'chanson' | 'artiste' | 'album'

const TYPES: readonly FavoriType[] = ['chanson', 'artiste', 'album']

/** Clé d'un favori dans l'ensemble : le type compte autant que l'identifiant */
export function favorisKey(type: FavoriType, id: number): string {
  return `${type}:${id}`
}

interface FavoriEntry {
  type_cible?: unknown
  id_cible?: unknown
}

/**
 * Ensemble des favoris lu depuis GET /api/favoris.
 * Forme réelle de la réponse : { data: [ { type_cible, id_cible, ... } ] }.
 */
export function favorisSetFromResponse(payload: unknown): ReadonlySet<string> {
  const data = (payload as { data?: unknown } | null | undefined)?.data
  if (!Array.isArray(data)) return new Set()

  const cles = (data as FavoriEntry[])
    .filter(
      (f): f is { type_cible: FavoriType; id_cible: number } =>
        TYPES.includes(f?.type_cible as FavoriType) && typeof f?.id_cible === 'number'
    )
    .map(f => favorisKey(f.type_cible, f.id_cible))

  return new Set(cles)
}

/** Nouvel ensemble avec ce favori en plus (l'original n'est pas modifié) */
export function withFavori(set: ReadonlySet<string>, type: FavoriType, id: number): ReadonlySet<string> {
  const copie = new Set(set)
  copie.add(favorisKey(type, id))
  return copie
}

/** Nouvel ensemble avec ce favori en moins (l'original n'est pas modifié) */
export function withoutFavori(set: ReadonlySet<string>, type: FavoriType, id: number): ReadonlySet<string> {
  const copie = new Set(set)
  copie.delete(favorisKey(type, id))
  return copie
}

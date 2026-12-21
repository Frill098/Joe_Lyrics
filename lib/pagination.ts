/** Taille de page par défaut des listes du catalogue (artistes, albums, chansons) */
export const DEFAULT_PAGE_SIZE = 24

/** Réponse paginée : les listes du catalogue renvoient toutes cette forme */
export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

/** Métadonnées de pagination d'une requête de liste */
export function paginationMeta(total: number, page: number, limit: number): PaginationMeta {
  return { total, page, limit, totalPages: Math.ceil(total / limit) }
}

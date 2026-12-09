import 'server-only'
import { revalidateTag } from 'next/cache'
import { CATALOGUE_CACHE_TAG } from '@/lib/data/home'

/**
 * Enrobe un gestionnaire de route qui modifie le catalogue (chansons, albums, artistes) :
 * si la réponse est un succès, le cache du catalogue (accueil…) est vidé immédiatement.
 */
export function invalidatesCatalogue<A extends unknown[], R extends Response>(
  handler: (...args: A) => Promise<R>
): (...args: A) => Promise<R> {
  return async (...args: A) => {
    const response = await handler(...args)
    if (response.ok) revalidateTag(CATALOGUE_CACHE_TAG)
    return response
  }
}

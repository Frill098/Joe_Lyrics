/**
 * Une image peut-elle passer par l'optimiseur next/image ?
 * Mêmes règles que buildImageRemotePatterns (security-headers.mjs) : miniatures YouTube,
 * stockage public Supabase du projet, chemins locaux. Toute autre source (autre domaine,
 * aperçu blob:/data:) est servie telle quelle, sinon next/image lèverait une erreur au rendu.
 */
export function isOptimizableImage(src: string, supabaseUrl: string | undefined): boolean {
  if (src.startsWith('/') && !src.startsWith('//')) return true

  let url: URL
  try {
    url = new URL(src)
  } catch {
    return false
  }
  if (url.protocol !== 'https:') return false
  if (url.hostname === 'i.ytimg.com') return true
  if (!supabaseUrl) return false

  try {
    return url.hostname === new URL(supabaseUrl).hostname && url.pathname.startsWith('/storage/v1/object/public/')
  } catch {
    return false
  }
}

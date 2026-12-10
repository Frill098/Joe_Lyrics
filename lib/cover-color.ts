import 'server-only'
import sharp from 'sharp'

/** Taille maximale d'une pochette analysée */
export const MAX_COVER_BYTES = 5 * 1024 * 1024
const FETCH_TIMEOUT_MS = 5000
const PUBLIC_STORAGE_PATH = '/storage/v1/object/public/'

type FetchLike = (input: string, init: RequestInit) => Promise<Response>

/**
 * Le serveur ne télécharge que des images publiques de confiance (protection SSRF) :
 * stockage public Supabase (tous projets : la préproduction contient des pochettes d'un autre
 * projet) et miniatures YouTube, en https uniquement.
 */
export function isColorSourceAllowed(url: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  if (parsed.protocol !== 'https:') return false
  if (parsed.hostname === 'i.ytimg.com') return true
  return parsed.hostname.endsWith('.supabase.co') && parsed.pathname.startsWith(PUBLIC_STORAGE_PATH)
}

function toHex(value: number): string {
  return Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, '0').toUpperCase()
}

/**
 * Couleur dominante d'une pochette (#RRGGBB), pour teinter la page chanson et le lecteur.
 * Ne lève jamais d'erreur : source refusée, échec réseau, fichier trop lourd ou illisible → null
 * (l'enregistrement de l'album ou de la chanson n'est pas bloqué).
 */
export async function computeCoverColor(url: string, fetchImpl: FetchLike = fetch): Promise<string | null> {
  if (!isColorSourceAllowed(url)) return null
  try {
    const response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const declared = Number(response.headers.get('content-length') ?? 0)
    if (declared > MAX_COVER_BYTES) throw new Error('pochette trop lourde')
    const buffer = Buffer.from(await response.arrayBuffer())
    if (buffer.byteLength > MAX_COVER_BYTES) throw new Error('pochette trop lourde')
    const { dominant } = await sharp(buffer).stats()
    return `#${toHex(dominant.r)}${toHex(dominant.g)}${toHex(dominant.b)}`
  } catch (error) {
    console.warn('[couleur de pochette] calcul impossible :', url, error instanceof Error ? error.message : error)
    return null
  }
}

/**
 * Champ couleur_dominante à enregistrer avec un album, selon sa couverture :
 * absente de la requête → inchangée ; retirée → effacée ; identique → inchangée ; nouvelle → recalculée.
 */
export async function coverColorUpdate(
  nextCover: string | null | undefined,
  previousCover: string | null | undefined,
  fetchImpl: FetchLike = fetch
): Promise<{ couleur_dominante?: string | null }> {
  if (nextCover === undefined) return {}
  if (!nextCover) return { couleur_dominante: null }
  if (nextCover === previousCover) return {}
  return { couleur_dominante: await computeCoverColor(nextCover, fetchImpl) }
}

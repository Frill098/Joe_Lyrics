/** Tailles d'icônes d'application servies par /pwa-icon/[taille] (iPhone : 180, Android : 192 et 512) */
export const PWA_ICON_SIZES = [180, 192, 512] as const

export type PwaIconSize = (typeof PWA_ICON_SIZES)[number]

export interface IconRequest {
  size: PwaIconSize
  /** Icône « maskable » : motif dans la zone centrale sûre, le système découpe le contour (cercle, carré arrondi…) */
  maskable: boolean
}

/** Valide la demande d'icône : seules les tailles prévues sont fabriquées (pas d'image de taille arbitraire) */
export function parseIconRequest(sizeParam: string, maskableParam: string | null): IconRequest | null {
  const size = PWA_ICON_SIZES.find(candidate => String(candidate) === sizeParam)
  return size ? { size, maskable: maskableParam === '1' } : null
}

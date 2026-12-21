import Image, { type ImageProps } from 'next/image'
import { isOptimizableImage } from '@/lib/image-src'

/** Pochettes de cartes : moitié d'écran sur mobile, un tiers sur tablette, 240 px au-delà */
export const CARD_IMAGE_SIZES = '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px'

interface OptimizedImageProps extends Omit<ImageProps, 'src' | 'width' | 'height'> {
  src: string
  /** Largeur affichée selon l'écran (attribut sizes) : détermine la taille téléchargée */
  sizes?: string
}

/**
 * Remplace <img> sans changer la mise en page : même balise, mêmes classes (taille fixée par le CSS).
 * Les dimensions 512×512 ne servent qu'au ratio avant chargement ; le fichier téléchargé est
 * redimensionné et converti (WebP) d'après `sizes`. Sources non autorisées : servies telles quelles.
 */
export default function OptimizedImage({ src, sizes = CARD_IMAGE_SIZES, alt, ...props }: OptimizedImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={512}
      height={512}
      sizes={sizes}
      unoptimized={!isOptimizableImage(src, process.env.NEXT_PUBLIC_SUPABASE_URL)}
      {...props}
    />
  )
}

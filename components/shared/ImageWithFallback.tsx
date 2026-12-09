'use client'
import { useState } from 'react'
import { Music2, User, Disc, FileText } from 'lucide-react'
import OptimizedImage from '@/components/shared/OptimizedImage'

type ImageType = 'chanson' | 'album' | 'artiste' | 'article'

interface ImageWithFallbackProps {
  src?: string | null
  fallbackSrc?: string | null
  alt: string
  type?: ImageType
  className?: string
  /** Largeur affichée selon l'écran (défaut : pochette de carte) */
  sizes?: string
  iconSize?: number
}

const FallbackIcon = ({ type, size = 20 }: { type: ImageType; size?: number }) => {
  const iconProps = { size, className: 'text-accent-contrast' }
  
  switch (type) {
    case 'chanson':
      return <Music2 {...iconProps} />
    case 'album':
      return <Disc {...iconProps} />
    case 'artiste':
      return <User {...iconProps} />
    case 'article':
      return <FileText {...iconProps} />
    default:
      return <Music2 {...iconProps} />
  }
}

export default function ImageWithFallback({
  src,
  fallbackSrc,
  alt,
  type = 'chanson',
  className = '',
  iconSize = 20,
  sizes
}: ImageWithFallbackProps) {
  const [imgError, setImgError] = useState(false)
  const [fallbackError, setFallbackError] = useState(false)

  // Si l'image principale existe et n'a pas d'erreur
  if (src && !imgError) {
    return (
      <OptimizedImage
        src={src}
        alt={alt}
        sizes={sizes}
        className={className}
        onError={() => setImgError(true)}
      />
    )
  }

  // Si l'image de fallback existe et n'a pas d'erreur
  if (fallbackSrc && !fallbackError) {
    return (
      <OptimizedImage
        src={fallbackSrc}
        alt={alt}
        sizes={sizes}
        className={className}
        onError={() => setFallbackError(true)}
      />
    )
  }

  // Sinon, afficher l'icône par défaut
  return (
    <div className={`bg-accent ${className} flex items-center justify-center`}>
      <FallbackIcon type={type} size={iconSize} />
    </div>
  )
}

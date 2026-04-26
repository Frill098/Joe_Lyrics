'use client'
import { useState } from 'react'
import { Music2, User, Disc, FileText } from 'lucide-react'

type ImageType = 'chanson' | 'album' | 'artiste' | 'article'

interface ImageWithFallbackProps {
  src?: string | null
  fallbackSrc?: string | null
  alt: string
  type?: ImageType
  className?: string
  iconSize?: number
}

const FallbackIcon = ({ type, size = 20 }: { type: ImageType; size?: number }) => {
  const iconProps = { size, className: 'text-white' }
  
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
  iconSize = 20
}: ImageWithFallbackProps) {
  const [imgError, setImgError] = useState(false)
  const [fallbackError, setFallbackError] = useState(false)

  // Si l'image principale existe et n'a pas d'erreur
  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        onError={() => setImgError(true)}
      />
    )
  }

  // Si l'image de fallback existe et n'a pas d'erreur
  if (fallbackSrc && !fallbackError) {
    return (
      <img
        src={fallbackSrc}
        alt={alt}
        className={className}
        onError={() => setFallbackError(true)}
      />
    )
  }

  // Sinon, afficher l'icône par défaut
  return (
    <div className={`${className} flex items-center justify-center`}
         style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
      <FallbackIcon type={type} size={iconSize} />
    </div>
  )
}

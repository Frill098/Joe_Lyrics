'use client'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

interface ArtisteCardProps {
  artiste: {
    id_artiste: number
    slug: string
    nom: string
    photo?: string | null
    bio?: string | null
  }
  variant?: 'default' | 'compact' | 'large'
}

export default function ArtisteCard({ artiste, variant = 'default' }: ArtisteCardProps) {
  if (variant === 'compact') {
    return (
      <Link href={`/artistes/${artiste.slug}`}>
        <div className="flex items-center gap-3 p-3 rounded-xl theme-hover transition-colors cursor-pointer group">
          <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
            <ImageWithFallback
              src={artiste.photo}
              alt={artiste.nom}
              type="artiste"
              className="w-full h-full object-cover"
              iconSize={20}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {artiste.nom}
            </h4>
            <p className="text-xs theme-text-muted truncate">Artiste</p>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'large') {
    return (
      <Link href={`/artistes/${artiste.slug}`}>
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group theme-card">
          <div className="aspect-square relative overflow-hidden">
            <ImageWithFallback
              src={artiste.photo}
              alt={artiste.nom}
              type="artiste"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              iconSize={64}
            />
          </div>
          <CardContent className="p-4">
            <h3 className="font-bold text-lg mb-1 truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
                style={{ fontFamily: 'Montserrat' }}>
              {artiste.nom}
            </h3>
            <p className="text-sm theme-text-muted">Artiste Gospel</p>
            {artiste.bio && (
              <p className="text-xs theme-text-faint mt-2 line-clamp-2">
                {artiste.bio}
              </p>
            )}
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/artistes/${artiste.slug}`}>
      <Card className="group hover:scale-[1.02] cursor-pointer theme-card transition-all">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
              <ImageWithFallback
                src={artiste.photo}
                alt={artiste.nom}
                type="artiste"
                className="w-full h-full object-cover"
                iconSize={32}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
                  style={{ fontFamily: 'Montserrat' }}>
                {artiste.nom}
              </h3>
              <p className="text-sm theme-text-muted">Artiste Gospel</p>
              {artiste.bio && (
                <p className="text-xs theme-text-faint mt-1 line-clamp-1">
                  {artiste.bio}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

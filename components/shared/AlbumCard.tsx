'use client'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

interface AlbumCardProps {
  album: {
    id_album: number
    slug: string
    titre: string
    annee_sortie: number
    couverture?: string | null
    artiste: {
      nom: string
      slug: string
    }
  }
  variant?: 'default' | 'compact' | 'large'
}

export default function AlbumCard({ album, variant = 'default' }: AlbumCardProps) {
  if (variant === 'compact') {
    return (
      <Link href={`/albums/${album.slug}`}>
        <div className="flex items-center gap-3 p-3 rounded-xl theme-hover transition-colors cursor-pointer group">
          <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
            <ImageWithFallback
              src={album.couverture}
              alt={album.titre}
              type="album"
              className="w-full h-full object-cover"
              iconSize={24}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {album.titre}
            </h4>
            <p className="text-xs theme-text-muted truncate">
              {album.artiste.nom} • {album.annee_sortie}
            </p>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'large') {
    return (
      <Link href={`/albums/${album.slug}`}>
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group theme-card w-36 sm:w-40">
          <div className="aspect-square relative overflow-hidden">
            <ImageWithFallback
              src={album.couverture}
              alt={album.titre}
              type="album"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              iconSize={48}
            />
          </div>
          <CardContent className="p-3">
            <h3 className="font-bold text-sm mb-1 truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
                style={{ fontFamily: 'Montserrat' }}>
              {album.titre}
            </h3>
            <p className="text-xs theme-text-muted truncate">
              {album.artiste.nom}
            </p>
            <p className="text-xs theme-text-faint mt-0.5">
              {album.annee_sortie}
            </p>
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/albums/${album.slug}`}>
      <Card className="group hover:scale-[1.02] cursor-pointer theme-card transition-all">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
              <ImageWithFallback
                src={album.couverture}
                alt={album.titre}
                type="album"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                iconSize={32}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
                  style={{ fontFamily: 'Montserrat' }}>
                {album.titre}
              </h3>
              <p className="text-sm theme-text-muted truncate">
                {album.artiste.nom}
              </p>
              <p className="text-xs theme-text-faint mt-0.5">
                {album.annee_sortie}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'

interface ChansonCardProps {
  chanson: {
    slug: string
    titre: string
    artiste: {
      nom: string
      slug: string
    }
    album?: {
      titre: string
      couverture?: string | null
    } | null
    youtube_url?: string | null
  }
  variant?: 'default' | 'compact' | 'large'
}

export default function ChansonCard({ chanson, variant = 'default' }: ChansonCardProps) {
  if (variant === 'compact') {
    return (
      <Link href={`/chansons/${chanson.slug}`}>
        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer group">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xl">🎵</span>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate group-hover:text-blue-600">{chanson.titre}</h4>
            <Link 
              href={`/artistes/${chanson.artiste.slug}`}
              className="text-xs text-gray-600 hover:text-blue-900 hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {chanson.artiste.nom}
            </Link>
          </div>
          {chanson.youtube_url && (
            <div className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
              ▶
            </div>
          )}
        </div>
      </Link>
    )
  }

  if (variant === 'large') {
    return (
      <Link href={`/chansons/${chanson.slug}`}>
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group">
          <div className="aspect-square bg-gradient-to-br from-blue-400 to-purple-500 relative overflow-hidden">
            {chanson.album?.couverture ? (
              <img
                src={chanson.album.couverture}
                alt={chanson.titre}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-white text-6xl">🎵</span>
              </div>
            )}
            {chanson.youtube_url && (
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100">
                  <span className="text-blue-600 text-2xl">▶</span>
                </div>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <h3 className="font-bold text-lg mb-1 truncate">{chanson.titre}</h3>
            <Link 
              href={`/artistes/${chanson.artiste.slug}`}
              className="text-sm text-gray-600 hover:text-blue-900 hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {chanson.artiste.nom}
            </Link>
            {chanson.album && (
              <p className="text-xs text-gray-500 mt-1 truncate">{chanson.album.titre}</p>
            )}
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/chansons/${chanson.slug}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="py-4">
          <h3 className="font-semibold text-lg mb-1">{chanson.titre}</h3>
          <Link 
            href={`/artistes/${chanson.artiste.slug}`}
            className="text-sm text-gray-600 hover:text-blue-900"
            onClick={(e) => e.stopPropagation()}
          >
            {chanson.artiste.nom}
          </Link>
        </CardContent>
      </Card>
    </Link>
  )
}

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import { Music2, ChevronRight, Mic2, Play } from 'lucide-react'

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
        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-teal-50 transition-colors cursor-pointer group">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
               style={{ background: 'linear-gradient(135deg, rgba(64,224,208,0.15), rgba(64,224,208,0.08))' }}>
            <Music2 size={20} style={{ color: '#40E0D0' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate group-hover:text-teal-500 transition-colors"
                style={{ color: '#000080' }}>
              {chanson.titre}
            </h4>
            <Link 
              href={`/artistes/${chanson.artiste.slug}`}
              className="text-xs hover:text-teal-500 transition-colors"
              style={{ color: '#708090' }}
              onClick={(e) => e.stopPropagation()}
            >
              {chanson.artiste.nom}
            </Link>
          </div>
          {chanson.youtube_url && (
            <Play size={16} style={{ color: '#40E0D0' }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
      </Link>
    )
  }

  if (variant === 'large') {
    return (
      <Link href={`/chansons/${chanson.slug}`}>
        <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group">
          <div className="aspect-square relative overflow-hidden"
               style={{ background: 'linear-gradient(135deg, #F0F8FF, #E0F7F5)' }}>
            {chanson.album?.couverture ? (
              <img
                src={chanson.album.couverture}
                alt={chanson.titre}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Music2 size={48} style={{ color: '#40E0D0' }} />
              </div>
            )}
            {chanson.youtube_url && (
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100"
                     style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}>
                  <Play size={24} className="text-white ml-1" />
                </div>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <h3 className="font-bold text-lg mb-1 truncate transition-colors group-hover:text-teal-500"
                style={{ color: '#000080', fontFamily: 'Montserrat' }}>
              {chanson.titre}
            </h3>
            <Link 
              href={`/artistes/${chanson.artiste.slug}`}
              className="text-sm hover:text-teal-500 transition-colors flex items-center gap-1"
              style={{ color: '#708090' }}
              onClick={(e) => e.stopPropagation()}
            >
              <Mic2 size={12} />
              {chanson.artiste.nom}
            </Link>
            {chanson.album && (
              <p className="text-xs mt-1 truncate" style={{ color: '#708090' }}>
                {chanson.album.titre}
              </p>
            )}
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={`/chansons/${chanson.slug}`}>
      <Card className="group hover:scale-[1.02] cursor-pointer">
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            {/* Icône musicale */}
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                 style={{ background: 'linear-gradient(135deg, rgba(64,224,208,0.15), rgba(64,224,208,0.08))' }}>
              <Music2 size={20} style={{ color: '#40E0D0' }} />
            </div>

            {/* Texte */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate transition-colors duration-200 group-hover:text-teal-500"
                  style={{ color: '#000080', fontFamily: 'Montserrat' }}>
                {chanson.titre}
              </h3>
              <Link
                href={`/artistes/${chanson.artiste.slug}`}
                className="flex items-center gap-1 text-sm mt-0.5 transition-colors hover:text-teal-500"
                style={{ color: '#708090' }}
                onClick={(e) => e.stopPropagation()}
              >
                <Mic2 size={12} />
                {chanson.artiste.nom}
              </Link>
            </div>

            {/* Flèche */}
            <ChevronRight size={18} style={{ color: '#40E0D0' }}
                          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

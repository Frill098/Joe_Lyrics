import Link from 'next/link'
import { Music2, Disc3, Mic2, ArrowRight } from 'lucide-react'

interface MusicSectionProps {
  title: string
  items: any[]
  type: 'song' | 'album' | 'artist'
  viewAllLink?: string
}

export default function MusicSection({ title, items, type, viewAllLink }: MusicSectionProps) {
  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold">{title}</h2>
        {viewAllLink && (
          <Link href={viewAllLink} className="text-blue-500 hover:text-blue-600 text-sm font-medium">
            <span className="inline-flex items-center gap-1">Voir tout <ArrowRight size={14} /></span>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {items.map((item, index) => (
          <MusicCard key={index} item={item} type={type} />
        ))}
      </div>
    </section>
  )
}

interface MusicCardProps {
  item: any
  type: 'song' | 'album' | 'artist'
}

function MusicCard({ item, type }: MusicCardProps) {
  const getLink = () => {
    if (type === 'song') return `/chansons/${item.slug}`
    if (type === 'album') return `/albums/${item.slug}`
    return `/artistes/${item.slug}`
  }

  const getImage = () => {
    if (type === 'song') return item.album?.couverture
    if (type === 'album') return item.couverture
    return item.photo
  }

  const getTitle = () => {
    if (type === 'song') return item.titre
    if (type === 'album') return item.titre
    return item.nom
  }

  const getSubtitle = () => {
    if (type === 'song' || type === 'album') return item.artiste?.nom
    return item.biographie?.substring(0, 50) + '...'
  }

  const getIcon = () => {
    if (type === 'song') return <Music2 className="w-20 h-20 text-white" />
    if (type === 'album') return <Disc3 className="w-20 h-20 text-white" />
    return <Mic2 className="w-20 h-20 text-white" />
  }

  return (
    <Link href={getLink()}>
      <div className="group cursor-pointer">
        <div className="aspect-square bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg mb-3 overflow-hidden relative">
          {getImage() ? (
            <img
              src={getImage()}
              alt={getTitle()}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {getIcon()}
            </div>
          )}
          
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-blue-600 text-xl">▶</span>
            </div>
          </div>
        </div>
        
        <h3 className="font-semibold text-sm truncate group-hover:underline">{getTitle()}</h3>
        {getSubtitle() && (
          <p className="text-xs text-gray-600 truncate">{getSubtitle()}</p>
        )}
      </div>
    </Link>
  )
}

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/Card'
import { Mic2, Star } from 'lucide-react'

interface ArtisteCardProps {
  artiste: {
    slug: string
    nom: string
    bio?: string | null
    photo?: string | null
    genres?: string[]
    estBeninois?: boolean
  }
}

export default function ArtisteCard({ artiste }: ArtisteCardProps) {
  return (
    <Link href={`/artistes/${artiste.slug}`}>
      <Card className="group hover:scale-[1.02] cursor-pointer bg-gray-800 border-gray-700 hover:border-gray-600">
        <div className="aspect-square relative overflow-hidden"
             style={{ background: 'linear-gradient(135deg, #1a1a2e, #16213e)' }}>
          {artiste.photo ? (
            <img
              src={artiste.photo}
              alt={artiste.nom}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-full flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}>
                <Mic2 size={28} className="text-white" />
              </div>
              <Star size={14} style={{ color: '#FFD700' }} />
            </div>
          )}
          {/* Overlay au hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
               style={{ background: 'linear-gradient(to top, rgba(64,224,208,0.3), transparent)' }} />
        </div>
        <CardContent>
          <h3 className="font-semibold text-base transition-colors group-hover:text-teal-400 text-white"
              style={{ fontFamily: 'Montserrat' }}>
            {artiste.nom}
          </h3>
          {artiste.bio && (
            <p className="text-sm mt-2 line-clamp-2 text-gray-400">
              {artiste.bio}
            </p>
          )}
          {(artiste.genres || artiste.estBeninois) && (
            <div className="flex flex-wrap gap-2 mt-3">
              {artiste.genres?.slice(0, 2).map((genre, index) => (
                <span
                  key={index}
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(64,224,208,0.12)', color: '#40E0D0' }}
                >
                  {genre}
                </span>
              ))}
              {artiste.estBeninois && (
                <span className="px-3 py-1 rounded-full text-xs font-medium text-white"
                      style={{ background: 'linear-gradient(135deg, #FFD700, #FFC000)' }}>
                  Béninois
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}

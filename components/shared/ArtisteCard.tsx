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
      <Card className="group hover:scale-[1.02] cursor-pointer theme-card">
        <div className="aspect-square relative overflow-hidden"
             style={{ background: 'linear-gradient(135deg, var(--bg-surface), var(--bg-surface-2))' }}>
          {artiste.photo ? (
            <img
              src={artiste.photo}
              alt={artiste.nom}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3">
              <div className="w-16 h-16 rounded-full flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                <Mic2 size={28} className="text-white" />
              </div>
              <Star size={14} style={{ color: '#F59E0B' }} />
            </div>
          )}
          {/* Overlay au hover */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
               style={{ background: 'linear-gradient(to top, rgba(13,148,136,0.15), transparent)' }} />
        </div>
        <CardContent>
          <h3 className="font-semibold text-base theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
              style={{ fontFamily: 'Montserrat' }}>
            {artiste.nom}
          </h3>
          {artiste.bio && (
            <p className="text-sm mt-2 line-clamp-2 theme-text-muted">
              {artiste.bio}
            </p>
          )}
          {(artiste.genres || artiste.estBeninois) && (
            <div className="flex flex-wrap gap-2 mt-3">
              {artiste.genres?.slice(0, 2).map((genre, index) => (
                <span
                  key={index}
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: 'rgba(13,148,136,0.08)', color: 'var(--primary-text)' }}
                >
                  {genre}
                </span>
              ))}
              {artiste.estBeninois && (
                <span className="px-3 py-1 rounded-full text-xs font-medium text-white"
                      style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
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

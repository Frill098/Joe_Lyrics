import Link from 'next/link'
import { Music2 } from 'lucide-react'
import { Chanson } from '@/types'

interface PopularSongsProps {
  chansons: Chanson[]
}

export default function PopularSongs({ chansons }: PopularSongsProps) {
  return (
    <section className="py-16" style={{ backgroundColor: 'var(--bg-surface)' }}>
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 theme-text"
            style={{ fontFamily: 'Montserrat' }}>
          Chansons Populaires
        </h2>

        <div className="max-w-4xl mx-auto space-y-4">
          {chansons.map((chanson, index) => {
            return (
              <Link
                key={chanson.id_chanson}
                href={`/chansons/${chanson.slug}`}
                className="block rounded-xl p-6 theme-card hover:border-teal-500/40 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold theme-text group-hover:text-teal-600 dark:group-hover:text-teal-400 transition"
                        style={{ fontFamily: 'Montserrat' }}>
                      {chanson.titre}
                    </h3>
                    <p className="theme-text-muted mt-1">
                      {chanson.artiste?.nom}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {chanson.lyrics_synchronises && (
                      <span className="px-3 py-1 rounded-full text-sm font-medium"
                            style={{ 
                              background: 'rgba(13, 148, 136, 0.08)', 
                              color: 'var(--primary-text)' 
                            }}>
                        Paroles synchronisées
                      </span>
                    )}
                    {chanson.youtube_url && (
                      <span className="theme-text-muted text-sm whitespace-nowrap">
                        <span className="flex items-center gap-1"><Music2 size={12} /> Audio disponible</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

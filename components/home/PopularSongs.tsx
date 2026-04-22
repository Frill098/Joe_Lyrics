import Link from 'next/link'
import { Chanson } from '@/types'

interface PopularSongsProps {
  chansons: Chanson[]
}

export default function PopularSongs({ chansons }: PopularSongsProps) {
  return (
    <section className="py-16 bg-gradient-to-b from-gray-900 to-gray-800">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 text-white"
            style={{ fontFamily: 'Montserrat' }}>
          Chansons Populaires
        </h2>

        <div className="max-w-4xl mx-auto space-y-4">
          {chansons.map((chanson, index) => {
            return (
              <Link
                key={chanson.id_chanson}
                href={`/chansons/${chanson.slug}`}
                className="block bg-gray-800 rounded-lg p-6 shadow-sm hover:shadow-xl border border-gray-700 hover:border-teal-500 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white group-hover:text-teal-400 transition"
                        style={{ fontFamily: 'Montserrat' }}>
                      {chanson.titre}
                    </h3>
                    <p className="text-gray-400 mt-1">
                      {chanson.artiste?.nom}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {chanson.lyrics_synchronises && (
                      <span className="px-3 py-1 rounded-full text-sm font-medium"
                            style={{ background: 'rgba(64,224,208,0.12)', color: '#40E0D0' }}>
                        Paroles synchronisées
                      </span>
                    )}
                    {chanson.youtube_url && (
                      <span className="text-gray-400 text-sm whitespace-nowrap">
                        🎵 Audio disponible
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

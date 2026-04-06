import Link from 'next/link'
import { Chanson } from '@/types'

interface PopularSongsProps {
  chansons: Chanson[]
}

const genreColors: Record<string, string> = {
  'Pop': 'bg-yellow-100 text-yellow-800',
  'Français': 'bg-orange-100 text-orange-800',
  'Yoruba': 'bg-green-100 text-green-800',
  'Goun': 'bg-blue-100 text-blue-800',
}

export default function PopularSongs({ chansons }: PopularSongsProps) {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">
          Chansons Populaires
        </h2>

        <div className="max-w-4xl mx-auto space-y-4">
          {chansons.map((chanson, index) => {
            // Simuler un genre basé sur l'index pour la démo
            const genres = ['Pop', 'Français', 'Yoruba', 'Goun']
            const genre = genres[index % genres.length]
            
            return (
              <Link
                key={chanson.id_chanson}
                href={`/chansons/${chanson.slug}`}
                className="block bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition">
                      {chanson.titre}
                    </h3>
                    <p className="text-gray-600 mt-1">
                      {chanson.artiste?.nom}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${genreColors[genre]}`}>
                      {genre}
                    </span>
                    <span className="text-gray-500 text-sm whitespace-nowrap">
                      Lyrics synchronisées avec audio
                    </span>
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

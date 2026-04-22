import Link from 'next/link'
import { Artiste } from '@/types'
import { Mic2 } from 'lucide-react'

interface FeaturedArtistsProps {
  artistes: Artiste[]
}

export default function FeaturedArtists({ artistes }: FeaturedArtistsProps) {
  return (
    <section className="py-16 bg-gray-800">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 text-white"
            style={{ fontFamily: 'Montserrat' }}>
          Artistes à la Une
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {artistes.map((artiste) => (
            <Link 
              key={artiste.id_artiste}
              href={`/artistes/${artiste.slug}`}
              className="group"
            >
              <div className="bg-gray-700 rounded-lg overflow-hidden shadow-md hover:shadow-xl border border-gray-600 hover:border-teal-500 transition-all transform hover:-translate-y-2">
                <div className="aspect-square relative bg-gradient-to-br from-gray-800 to-gray-900">
                  {artiste.photo ? (
                    <img
                      src={artiste.photo}
                      alt={artiste.nom}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}>
                      <Mic2 size={64} className="text-white" />
                    </div>
                  )}
                </div>
                
                <div className="p-6 text-center">
                  <h3 className="text-xl font-bold text-white mb-2"
                      style={{ fontFamily: 'Montserrat' }}>
                    {artiste.nom}
                  </h3>
                  {artiste.biographie && (
                    <p className="text-gray-400 text-sm line-clamp-2">
                      {artiste.biographie}
                    </p>
                  )}
                  <span className="inline-block mt-4 font-semibold group-hover:text-teal-400 transition"
                        style={{ color: '#40E0D0' }}>
                    Découvrir l'artiste →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { Artiste } from '@/types'

interface FeaturedArtistsProps {
  artistes: Artiste[]
}

export default function FeaturedArtists({ artistes }: FeaturedArtistsProps) {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">
          Artistes à la Une
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {artistes.map((artiste) => (
            <Link 
              key={artiste.id_artiste}
              href={`/artistes/${artiste.slug}`}
              className="group"
            >
              <div className="bg-gray-100 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all transform hover:-translate-y-2">
                <div className="aspect-square relative bg-gray-200">
                  {artiste.photo ? (
                    <Image
                      src={artiste.photo}
                      alt={artiste.nom}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
                      <span className="text-6xl text-white font-bold">
                        {artiste.nom.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="p-6 text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {artiste.nom}
                  </h3>
                  {artiste.biographie && (
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {artiste.biographie}
                    </p>
                  )}
                  <span className="inline-block mt-4 text-blue-600 font-semibold group-hover:text-blue-700">
                    Artistes béninois →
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

import Link from 'next/link'
import { Artiste } from '@/types'
import { Mic2, ArrowRight } from 'lucide-react'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

interface FeaturedArtistsProps {
  artistes: Artiste[]
}

export default function FeaturedArtists({ artistes }: FeaturedArtistsProps) {
  return (
    <section className="py-16" style={{ backgroundColor: 'var(--bg-card)' }}>
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 theme-text"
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
              <div className="theme-card overflow-hidden hover:border-teal-500/40 transition-all transform hover:-translate-y-1">
                <div className="aspect-square relative overflow-hidden">
                  <ImageWithFallback
                    src={artiste.photo}
                    alt={artiste.nom}
                    type="artiste"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    iconSize={64}
                  />
                </div>
                
                <div className="p-6 text-center">
                  <h3 className="text-xl font-bold theme-text mb-2"
                      style={{ fontFamily: 'Montserrat' }}>
                    {artiste.nom}
                  </h3>
                  {artiste.biographie && (
                    <p className="theme-text-muted text-sm line-clamp-2">
                      {artiste.biographie}
                    </p>
                  )}
                  <span className="inline-block mt-4 font-semibold text-sm theme-text-accent group-hover:underline transition">
                    <span className="inline-flex items-center gap-1">Découvrir l'artiste <ArrowRight size={14} /></span>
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

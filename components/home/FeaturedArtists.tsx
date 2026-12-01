import type { ArtisteListItem } from '@/lib/data/home'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import ArtisteCard from '@/components/shared/ArtisteCard'

interface FeaturedArtistsProps {
  artistes: ArtisteListItem[]
}

export default function FeaturedArtists({ artistes }: FeaturedArtistsProps) {
  return (
    <section aria-label="Artistes à la une" className="theme-surface">
      <HorizontalScroller title="Artistes à la une" viewAllHref="/artistes">
        {artistes.map(artiste => (
          <ScrollItem key={artiste.id_artiste}>
            <ArtisteCard
              artiste={{
                id_artiste: artiste.id_artiste,
                slug: artiste.slug,
                nom: artiste.nom,
                photo: artiste.photo,
                bio: artiste.biographie,
              }}
              variant="large"
            />
          </ScrollItem>
        ))}
      </HorizontalScroller>
    </section>
  )
}

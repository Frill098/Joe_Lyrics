import { Artiste } from '@/types'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import ArtisteCard from '@/components/shared/ArtisteCard'

interface FeaturedArtistsProps {
  artistes: Artiste[]
}

export default function FeaturedArtists({ artistes }: FeaturedArtistsProps) {
  return (
    <section style={{ backgroundColor: 'var(--bg-card)' }}>
      <HorizontalScroller title="Artistes à la Une" viewAllHref="/artistes">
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

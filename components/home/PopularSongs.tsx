import type { ChansonListItem } from '@/lib/data/home'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import ChansonCard from '@/components/shared/ChansonCard'

interface PopularSongsProps {
  chansons: ChansonListItem[]
}

export default function PopularSongs({ chansons }: PopularSongsProps) {
  return (
    <section aria-label="Chansons populaires">
      <HorizontalScroller title="Chansons populaires" viewAllHref="/chansons">
        {chansons.map(chanson => (
          <ScrollItem key={chanson.id_chanson}>
            <ChansonCard chanson={chanson} variant="large" />
          </ScrollItem>
        ))}
      </HorizontalScroller>
    </section>
  )
}

import type { ChansonListItem } from '@/lib/data/home'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import ChansonCard from '@/components/shared/ChansonCard'

interface SongsRowProps {
  title: string
  chansons: ChansonListItem[]
  viewAllHref?: string
}

/** Rangée défilante de chansons (Tendances, Nouveautés…) ; rien si la liste est vide */
export default function SongsRow({ title, chansons, viewAllHref }: SongsRowProps) {
  if (chansons.length === 0) return null
  return (
    <section aria-label={title}>
      <HorizontalScroller title={title} viewAllHref={viewAllHref}>
        {chansons.map(chanson => (
          <ScrollItem key={chanson.id_chanson}>
            <ChansonCard chanson={chanson} variant="large" />
          </ScrollItem>
        ))}
      </HorizontalScroller>
    </section>
  )
}

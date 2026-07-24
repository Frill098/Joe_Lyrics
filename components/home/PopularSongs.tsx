import Link from 'next/link'
import { Music2 } from 'lucide-react'
import { Chanson } from '@/types'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import ChansonCard from '@/components/shared/ChansonCard'

interface PopularSongsProps {
  chansons: Chanson[]
}

export default function PopularSongs({ chansons }: PopularSongsProps) {
  return (
    <section style={{ backgroundColor: 'var(--bg-surface)' }}>
      <HorizontalScroller title="Chansons Populaires" viewAllHref="/chansons">
        {chansons.map(chanson => (
          <ScrollItem key={chanson.id_chanson}>
            <ChansonCard chanson={chanson} variant="large" />
          </ScrollItem>
        ))}
      </HorizontalScroller>
    </section>
  )
}

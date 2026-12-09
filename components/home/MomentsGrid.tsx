import Link from 'next/link'
import type { Moment } from '@prisma/client'
import type { MomentCount } from '@/lib/data/home'
import { momentLabel, momentSlug } from '@/lib/moments'

// Couleur de chaque tuile (tokens uniquement ; texte posé sur le fond avec un contraste vérifié dans les deux modes)
const TILE_CLASSES: Record<Moment, string> = {
  louange: 'bg-accent text-accent-contrast',
  adoration: 'bg-info text-page',
  culte_dimanche: 'bg-success text-page',
  mariage: 'bg-warning text-page',
  veillee: 'bg-fg text-page',
  obseques: 'bg-subtle text-fg border border-line',
}

/** « Pour chaque moment » : tuiles vers /moments/[slug] (2 colonnes sur mobile, 3 puis 6 sur grand écran) */
export default function MomentsGrid({ moments }: { moments: MomentCount[] }) {
  if (moments.length === 0) return null
  return (
    <section aria-labelledby="moments" className="container mx-auto px-4 sm:px-6 py-6">
      <h2 id="moments" className="text-xl sm:text-2xl font-bold text-fg mb-3 sm:mb-4">Pour chaque moment</h2>
      <ul className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {moments.map(({ value, count }) => (
          <li key={value}>
            <Link
              href={`/moments/${momentSlug(value)}`}
              className={`pressable flex flex-col justify-end h-20 sm:h-24 rounded-2xl p-4 ${TILE_CLASSES[value]}`}
            >
              <span className="text-base sm:text-lg font-bold leading-tight">{momentLabel(value)}</span>
              <span className="text-xs opacity-90">{count} chant{count > 1 ? 's' : ''}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

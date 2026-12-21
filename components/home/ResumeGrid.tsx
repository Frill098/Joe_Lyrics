import Link from 'next/link'
import type { ChansonListItem } from '@/lib/data/home'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

/** « Reprendre » : dernières chansons ouvertes, en tuiles compactes (2 colonnes sur mobile, 3 sur PC) */
export default function ResumeGrid({ chansons }: { chansons: ChansonListItem[] }) {
  if (chansons.length === 0) return null
  return (
    <section aria-labelledby="reprendre" className="container mx-auto px-4 sm:px-6 py-6">
      <h2 id="reprendre" className="text-xl sm:text-2xl font-bold text-fg mb-3 sm:mb-4">Reprendre</h2>
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
        {chansons.map(chanson => (
          <li key={chanson.id_chanson}>
            <Link
              href={`/chansons/${chanson.slug}`}
              className="pressable flex items-center gap-3 h-14 sm:h-16 rounded-xl bg-surface border border-line overflow-hidden"
            >
              <span className="w-14 sm:w-16 h-full shrink-0">
                <ImageWithFallback
                  sizes="64px"
                  src={chanson.album?.couverture ?? chanson.image_url}
                  alt=""
                  type="chanson"
                  className="w-full h-full object-cover"
                  iconSize={20}
                />
              </span>
              <span className="min-w-0 pr-3 text-[13px] sm:text-sm font-semibold leading-snug text-fg line-clamp-2">
                {chanson.titre}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

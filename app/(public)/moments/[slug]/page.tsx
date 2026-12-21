import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Music2 } from 'lucide-react'
import { momentFromSlug, momentLabel } from '@/lib/moments'
import { getChansonsByMoment } from '@/lib/data/moments'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import PlayAllButton from '@/components/moments/PlayAllButton'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const moment = momentFromSlug((await params).slug)
  if (!moment) return { title: 'Moment introuvable' }
  const label = momentLabel(moment)
  return {
    title: `${label} — chants`,
    description: `Les chants gospel béninois pour ${label.toLowerCase()} : paroles et écoute sur JoeLyrics.`,
  }
}

/** Collection d'un moment (Louange, Mariage…) : liste des chants, lien vers les paroles */
export default async function MomentPage({ params }: Props) {
  const moment = momentFromSlug((await params).slug)
  if (!moment) notFound()

  const chansons = await getChansonsByMoment(moment)
  const label = momentLabel(moment)

  return (
    <div className="container mx-auto px-4 sm:px-6 py-6 lg:py-10 page-enter">
      <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">Pour chaque moment</p>
      <h1 className="mt-1 text-3xl sm:text-4xl lg:text-5xl font-bold text-fg">{label}</h1>
      <p className="mt-2 text-fg-muted">
        {chansons.length} chant{chansons.length > 1 ? 's' : ''}
      </p>

      {chansons.length === 0 ? (
        <div className="mt-10 text-center">
          <Music2 size={40} className="mx-auto mb-3 text-fg-faint" aria-hidden="true" />
          <p className="text-fg-muted">Aucun chant n’est encore classé dans ce moment.</p>
          <Link href="/chansons" className="btn-secondary mt-6">Voir toutes les chansons</Link>
        </div>
      ) : (
        <>
          <div className="mt-5">
            <PlayAllButton chansons={chansons} />
          </div>
          <ul className="mt-6 flex flex-col">
            {chansons.map(chanson => (
              <li key={chanson.id_chanson}>
                <Link
                  href={`/chansons/${chanson.slug}`}
                  className="flex items-center gap-3 min-h-16 py-2 rounded-xl hover:bg-subtle transition-colors"
                >
                  <span className="w-12 h-12 shrink-0 rounded-lg overflow-hidden">
                    <ImageWithFallback
                      sizes="48px"
                      src={chanson.album?.couverture ?? chanson.image_url}
                      alt=""
                      type="chanson"
                      className="w-full h-full object-cover"
                      iconSize={20}
                    />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block truncate text-[15px] font-semibold text-fg">{chanson.titre}</span>
                    <span className="block truncate text-sm text-fg-muted">{chanson.artiste.nom}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

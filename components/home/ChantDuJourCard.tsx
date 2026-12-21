'use client'

import Link from 'next/link'
import { Play, Pause } from 'lucide-react'
import type { ChantDuJour } from '@/lib/data/chant-du-jour'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

/** Carte mise en avant « Chant du jour » : pochette, titre, extrait des paroles, Lire / Écouter */
export default function ChantDuJourCard({ chantDuJour }: { chantDuJour: ChantDuJour }) {
  const { chanson, extrait } = chantDuJour
  const { playTrack, currentTrack, isPlaying, togglePlay } = useMusicPlayer()
  const isCurrent = currentTrack?.id === chanson.id_chanson
  const cover = chanson.album?.couverture ?? chanson.image_url

  const listen = () => {
    if (!chanson.youtube_url) return
    if (isCurrent) return togglePlay()
    playTrack({
      id: chanson.id_chanson,
      titre: chanson.titre,
      artiste: chanson.artiste.nom,
      artisteSlug: chanson.artiste.slug,
      slug: chanson.slug,
      youtube_url: chanson.youtube_url,
      image_url: cover,
      duree: chanson.duree,
    })
  }

  return (
    <section aria-labelledby="chant-du-jour" className="container mx-auto px-4 sm:px-6 py-4">
      <div className="rounded-3xl bg-surface border border-line p-4 sm:p-6 flex flex-col lg:flex-row gap-4 lg:gap-8 lg:items-center">
        <div className="flex gap-4 items-center lg:block">
          <span className="block w-24 h-24 sm:w-28 sm:h-28 lg:w-56 lg:h-56 shrink-0 rounded-2xl overflow-hidden">
            <ImageWithFallback
              sizes="(max-width: 1024px) 112px, 224px"
              src={cover}
              alt=""
              type="chanson"
              className="w-full h-full object-cover"
              iconSize={40}
            />
          </span>
          <div className="min-w-0 lg:hidden">
            <p id="chant-du-jour" className="text-xs font-bold uppercase tracking-wider text-accent-ink">Chant du jour</p>
            <h2 className="mt-1 text-2xl font-bold leading-tight text-fg">{chanson.titre}</h2>
            <p className="mt-1 text-sm text-fg-muted truncate">{chanson.artiste.nom}</p>
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <div className="hidden lg:block">
            <p aria-hidden="true" className="text-xs font-bold uppercase tracking-wider text-accent-ink">Chant du jour</p>
            <p className="mt-2 font-display text-4xl font-bold leading-tight text-fg">{chanson.titre}</p>
            <p className="mt-2 text-fg-muted">{chanson.artiste.nom}</p>
          </div>
          {extrait.length > 0 && (
            <blockquote className="text-base lg:text-xl leading-relaxed text-fg">
              {extrait.map((line, i) => (
                <span key={i} className="block">{line}</span>
              ))}
            </blockquote>
          )}
          <div className="flex gap-3">
            <Link href={`/chansons/${chanson.slug}`} className="btn-primary flex-1 sm:flex-none">
              Lire les paroles
            </Link>
            {chanson.youtube_url && (
              <button type="button" onClick={listen} className="btn-secondary" aria-label={isCurrent && isPlaying ? 'Pause' : `Écouter ${chanson.titre}`}>
                {isCurrent && isPlaying ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                <span className="hidden sm:inline">{isCurrent && isPlaying ? 'Pause' : 'Écouter'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Bloc de chargement animé (classe .skeleton de app/globals.css), invisible pour les lecteurs d'écran */
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn('skeleton', className)} {...props} />
}

/** Zone de chargement d'une page : annoncée une seule fois aux lecteurs d'écran */
function LoadingRegion({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">Chargement…</span>
      {children}
    </div>
  )
}

/** Carte fantôme : pochette + titre + sous-titre (même gabarit que les cartes du catalogue) */
function SkeletonCard({ round = false }: { round?: boolean }) {
  return (
    <div data-slot="skeleton-card">
      <Skeleton className={cn('aspect-square w-full', round ? 'rounded-full' : 'rounded-xl')} />
      <Skeleton className={cn('mt-3 h-4 w-3/4', round && 'mx-auto')} />
      <Skeleton className={cn('mt-2 h-3 w-1/2', round && 'mx-auto')} />
    </div>
  )
}

interface SkeletonScrollerProps {
  /** Nombre de cartes fantômes */
  count?: number
  /** Pochettes rondes (artistes) au lieu de carrées */
  round?: boolean
  /** false quand la section est déjà dans une LoadingRegion */
  announce?: boolean
  className?: string
}

/** Squelette d'une section défilante (titre + rangée de cartes), même gabarit que HorizontalScroller */
function SkeletonScroller({ count = 5, round = false, announce = true, className }: SkeletonScrollerProps) {
  const content = (
    <>
      <div className="container mx-auto px-4 sm:px-6 mb-4 sm:mb-5">
        <Skeleton className="h-7 w-48" />
      </div>
      <div className="container mx-auto flex gap-3 sm:gap-4 overflow-hidden px-4 sm:px-6">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="shrink-0 w-[44vw] min-w-[150px] max-w-[220px] sm:w-[200px]">
            <SkeletonCard round={round} />
          </div>
        ))}
      </div>
    </>
  )
  const spacing = cn('py-8 sm:py-10', className)
  return announce ? <LoadingRegion className={spacing}>{content}</LoadingRegion> : <div className={spacing}>{content}</div>
}

/** Grille de cartes des pages de liste (2 colonnes sur mobile, jusqu'à 5 sur grand écran) */
function SkeletonGrid({ count = 10, round = false }: { count?: number; round?: boolean }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} round={round} />
      ))}
    </div>
  )
}

/** Liste de titres : vignette 48 px + titre + artiste (lignes de 64 px, cible tactile confortable) */
function SkeletonTrackList({ count = 6 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-1">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 h-16">
          <Skeleton className="h-12 w-12 shrink-0 rounded-lg" />
          <div className="flex-1 min-w-0">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** En-tête des pages de liste : titre + champ de filtre */
function SkeletonListHeader() {
  return (
    <div className="mb-6 lg:mb-8">
      <Skeleton className="h-8 sm:h-10 w-48 sm:w-64 mb-2" />
      <Skeleton className="h-4 w-36 mb-6" />
      <Skeleton className="h-12 w-full max-w-xl rounded-xl" />
    </div>
  )
}

export { Skeleton, LoadingRegion, SkeletonCard, SkeletonScroller, SkeletonGrid, SkeletonTrackList, SkeletonListHeader }

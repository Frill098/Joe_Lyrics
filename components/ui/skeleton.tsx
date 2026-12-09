import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** Bloc de chargement animé (classe .skeleton de app/globals.css), invisible pour les lecteurs d'écran */
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn('skeleton', className)} {...props} />
}

interface SkeletonScrollerProps {
  /** Nombre de cartes fantômes */
  count?: number
  /** Pochettes rondes (artistes) au lieu de carrées */
  round?: boolean
  className?: string
}

/** Squelette d'une section défilante (titre + rangée de cartes), même gabarit que HorizontalScroller */
function SkeletonScroller({ count = 5, round = false, className }: SkeletonScrollerProps) {
  return (
    <div role="status" className={cn('py-8 sm:py-10', className)}>
      <span className="sr-only">Chargement…</span>
      <div className="container mx-auto px-4 sm:px-6 mb-4 sm:mb-5">
        <Skeleton className="h-7 w-48" />
      </div>
      <div className="container mx-auto flex gap-3 sm:gap-4 overflow-hidden px-4 sm:px-6">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} data-slot="skeleton-card" className="shrink-0 w-[44vw] min-w-[150px] max-w-[220px] sm:w-[200px]">
            <Skeleton className={cn('aspect-square w-full', round ? 'rounded-full' : 'rounded-xl')} />
            <Skeleton className="mt-3 h-4 w-3/4" />
            <Skeleton className="mt-2 h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { Skeleton, SkeletonScroller }

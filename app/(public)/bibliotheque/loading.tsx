import { LoadingRegion, Skeleton, SkeletonGrid } from '@/components/ui/skeleton'

// Squelette de la bibliothèque : titre, onglets (pastilles défilantes) et grille
export default function Loading() {
  return (
    <LoadingRegion className="container mx-auto px-4 py-6 lg:py-10">
      <Skeleton className="h-8 sm:h-10 w-48 mb-6" />
      <div className="flex gap-2 mb-6 overflow-hidden">
        {[104, 96, 88, 112].map((width, i) => (
          <Skeleton key={i} className="h-9 shrink-0 rounded-full" style={{ width }} />
        ))}
      </div>
      <SkeletonGrid count={8} />
    </LoadingRegion>
  )
}

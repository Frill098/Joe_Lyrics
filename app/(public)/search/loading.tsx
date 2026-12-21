import { LoadingRegion, Skeleton, SkeletonTrackList } from '@/components/ui/skeleton'

// Squelette de la recherche : titre, filtres (pastilles défilantes) et résultats en liste
export default function Loading() {
  return (
    <LoadingRegion className="container mx-auto px-4 py-8">
      <Skeleton className="h-8 sm:h-10 w-64 max-w-full mb-6" />
      <div className="flex gap-3 mb-8 overflow-hidden">
        {[96, 112, 96, 104].map((width, i) => (
          <Skeleton key={i} className="h-10 shrink-0 rounded-full" style={{ width }} />
        ))}
      </div>
      <SkeletonTrackList count={8} />
    </LoadingRegion>
  )
}

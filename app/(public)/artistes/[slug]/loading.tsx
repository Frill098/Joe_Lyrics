import { LoadingRegion, Skeleton, SkeletonTrackList } from '@/components/ui/skeleton'

// Squelette de la page artiste : mêmes dimensions que ArtisteDetailClient
// (mobile : photo ronde 96 px alignée en bas avec le nom)
export default function Loading() {
  return (
    <LoadingRegion>
      <div className="container mx-auto px-4 py-6 md:py-10" style={{ minHeight: '240px' }}>
        <div className="flex items-end gap-4 md:gap-6">
          <Skeleton className="w-24 h-24 md:w-40 md:h-40 lg:w-48 lg:h-48 shrink-0 rounded-full" />
          <div className="pb-2 flex-1 min-w-0">
            <Skeleton className="h-3 w-14 mb-2" />
            <Skeleton className="h-8 md:h-12 lg:h-14 w-3/4 mb-3" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 mt-6">
          <Skeleton className="h-12 w-36 rounded-full" />
          <Skeleton className="h-12 w-32 rounded-full" />
        </div>
      </div>
      <div className="container mx-auto px-4 py-6">
        <Skeleton className="h-7 w-48 mb-6" />
        <SkeletonTrackList count={5} />
      </div>
    </LoadingRegion>
  )
}

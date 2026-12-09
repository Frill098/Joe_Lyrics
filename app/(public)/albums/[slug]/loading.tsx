import { LoadingRegion, Skeleton, SkeletonTrackList } from '@/components/ui/skeleton'

// Squelette de la page album : mêmes dimensions que AlbumDetailClient
// (mobile : pochette 128 px centrée au-dessus des infos)
export default function Loading() {
  return (
    <LoadingRegion>
      <div className="container mx-auto px-4 py-6 md:py-12">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <Skeleton className="w-32 md:w-72 lg:w-80 aspect-square shrink-0 rounded-2xl mx-auto md:mx-0" />
          <div className="flex-1 w-full">
            <Skeleton className="h-4 w-16 mb-4" />
            <Skeleton className="h-8 md:h-12 w-3/4 mb-4 md:mb-6" />
            <div className="flex items-center gap-3 mb-6">
              <Skeleton className="w-10 h-10 rounded-full" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-12 w-36 rounded-full" />
              <Skeleton className="h-12 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6">
        <Skeleton className="h-7 w-52 mb-6" />
        <SkeletonTrackList count={8} />
      </div>
    </LoadingRegion>
  )
}

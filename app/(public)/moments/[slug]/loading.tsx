import { LoadingRegion, Skeleton, SkeletonTrackList } from '@/components/ui/skeleton'

// Squelette d'une collection « moment » : mêmes blocs que la page (titre, nombre, bouton, liste)
export default function Loading() {
  return (
    <LoadingRegion className="container mx-auto px-4 sm:px-6 py-6 lg:py-10">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-2 h-9 sm:h-10 lg:h-12 w-56" />
      <Skeleton className="mt-3 h-4 w-20" />
      <Skeleton className="mt-5 h-11 w-40 rounded-full" />
      <div className="mt-6">
        <SkeletonTrackList count={8} />
      </div>
    </LoadingRegion>
  )
}

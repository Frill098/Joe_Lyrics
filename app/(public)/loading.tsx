import { LoadingRegion, Skeleton, SkeletonScroller } from '@/components/ui/skeleton'

// Squelette de l'accueil : mêmes blocs et dimensions que la page (salutation, recherche mobile,
// « Reprendre », chant du jour, rangées défilantes)
export default function Loading() {
  return (
    <LoadingRegion className="pb-6">
      <div className="container mx-auto px-4 sm:px-6 pt-6 lg:pt-10 pb-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-2 h-9 sm:h-10 lg:h-12 w-64 sm:w-80" />
        <Skeleton className="lg:hidden mt-4 h-12 w-full rounded-xl" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-6">
        <Skeleton className="h-7 w-32 mb-3 sm:mb-4" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-14 sm:h-16 rounded-xl" />
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-4">
        <div className="rounded-3xl border border-line p-4 sm:p-6 flex flex-col lg:flex-row gap-4 lg:gap-8">
          <div className="flex gap-4 items-center">
            <Skeleton className="w-24 h-24 sm:w-28 sm:h-28 lg:w-56 lg:h-56 shrink-0 rounded-2xl" />
            <div className="flex-1 lg:hidden">
              <Skeleton className="h-3 w-24 mb-2" />
              <Skeleton className="h-7 w-40 mb-2" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-3">
            <Skeleton className="h-5 w-11/12" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="mt-1 h-11 w-full sm:w-44 rounded-full" />
          </div>
        </div>
      </div>

      <SkeletonScroller announce={false} />
      <SkeletonScroller announce={false} />
    </LoadingRegion>
  )
}

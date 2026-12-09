import { LoadingRegion, Skeleton, SkeletonScroller } from '@/components/ui/skeleton'

// Squelette de l'accueil : en-tête centré puis sections défilantes (chansons, artistes, albums)
export default function Loading() {
  return (
    <LoadingRegion>
      <div className="container mx-auto px-4 pt-12 pb-10 sm:pt-16 lg:pt-24 lg:pb-16 flex flex-col items-center">
        <Skeleton className="h-9 w-64 rounded-full mb-6 sm:mb-8" />
        <Skeleton className="h-10 sm:h-12 lg:h-16 w-56 sm:w-72 lg:w-96 mb-5" />
        <Skeleton className="h-5 lg:h-7 w-64 lg:w-80 mb-3" />
        <Skeleton className="h-4 w-72 max-w-full mb-8 sm:mb-10" />
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm sm:max-w-none sm:w-auto">
          <Skeleton className="h-11 sm:w-56 rounded-full" />
          <Skeleton className="h-11 sm:w-48 rounded-full" />
        </div>
      </div>
      <SkeletonScroller announce={false} />
      <SkeletonScroller announce={false} round />
      <SkeletonScroller announce={false} />
    </LoadingRegion>
  )
}

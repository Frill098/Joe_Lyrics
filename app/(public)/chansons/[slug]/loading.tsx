import { LoadingRegion, Skeleton } from '@/components/ui/skeleton'

// Squelette de la page chanson : mêmes dimensions que ChansonDetailClient
// (mobile : pochette 96 px + infos côte à côte ; PC : grande pochette à gauche)
export default function Loading() {
  return (
    <LoadingRegion>
      <div className="py-6 lg:py-16">
        <div className="container mx-auto px-4">
          {/* Mobile */}
          <div className="flex lg:hidden gap-4 items-center mb-4">
            <Skeleton className="w-24 h-24 shrink-0 rounded-xl" />
            <div className="flex-1 min-w-0">
              <Skeleton className="h-3 w-16 mb-2" />
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
          {/* PC */}
          <div className="hidden lg:flex gap-8 items-start mb-8">
            <Skeleton className="w-80 aspect-square shrink-0 rounded-2xl" />
            <div className="flex-1 pt-4">
              <Skeleton className="h-4 w-24 mb-4" />
              <Skeleton className="h-14 w-2/3 mb-6" />
              <Skeleton className="h-6 w-48 mb-6" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-10 sm:h-12 w-32 sm:w-40 rounded-full" />
            <Skeleton className="h-10 sm:h-12 w-28 rounded-full" />
            <Skeleton className="h-10 sm:h-12 w-28 rounded-full" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 lg:py-8">
        {/* Onglets */}
        <div className="flex gap-4 border-b theme-divider mb-4 lg:mb-8 pb-3">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-24" />
        </div>
        {/* Paroles */}
        <div className="theme-card p-4 sm:p-6 max-w-3xl">
          {[90, 75, 85, 60, 0, 80, 70, 88, 65].map((width, i) =>
            width === 0 ? (
              <div key={i} className="h-6" />
            ) : (
              <Skeleton key={i} className="h-5 mb-4" style={{ width: `${width}%` }} />
            )
          )}
        </div>
      </div>
    </LoadingRegion>
  )
}

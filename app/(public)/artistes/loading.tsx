import { LoadingRegion, SkeletonGrid, SkeletonListHeader } from '@/components/ui/skeleton'

// Squelette de la liste des artistes (photos rondes)
export default function Loading() {
  return (
    <LoadingRegion className="container mx-auto px-4 py-8">
      <SkeletonListHeader />
      <SkeletonGrid round />
    </LoadingRegion>
  )
}

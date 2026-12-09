import { LoadingRegion, SkeletonGrid, SkeletonListHeader } from '@/components/ui/skeleton'

// Squelette de la liste des chansons (même conteneur et même grille que la page)
export default function Loading() {
  return (
    <LoadingRegion className="container mx-auto px-4 py-6 lg:py-10">
      <SkeletonListHeader />
      <SkeletonGrid />
    </LoadingRegion>
  )
}

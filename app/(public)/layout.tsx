import type { Metadata } from 'next'
import PublicHeader from '@/components/layout/public/PublicHeader'
import PublicFooter from '@/components/layout/public/PublicFooter'
import PublicMain from '@/components/layout/public/PublicMain'
import MobileBottomNav from '@/components/layout/MobileBottomNav'

export const metadata: Metadata = {
  title: 'JoeLyrics - Paroles Gospel Béninois',
  description: 'Au commencement était la Parole - Plateforme dédiée aux paroles des chants gospel béninois',
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <PublicHeader />
      <PublicMain>{children}</PublicMain>
      <PublicFooter />
      {/* Mobile bottom navigation — lg:hidden inside component */}
      <MobileBottomNav />
    </>
  )
}

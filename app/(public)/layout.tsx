import type { Metadata } from 'next'
import PublicHeader from '@/components/layout/public/PublicHeader'
import PublicFooter from '@/components/layout/public/PublicFooter'
import PublicMain from '@/components/layout/public/PublicMain'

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
    </>
  )
}

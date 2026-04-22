import type { Metadata } from 'next'
import PublicHeader from '@/components/layout/public/PublicHeader'
import PublicFooter from '@/components/layout/public/PublicFooter'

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
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </>
  )
}

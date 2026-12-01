import type { Metadata } from 'next'
import PublicHeader from '@/components/layout/public/PublicHeader'
import PublicFooter from '@/components/layout/public/PublicFooter'
import PublicMain from '@/components/layout/public/PublicMain'
import MobileBottomNav from '@/components/layout/MobileBottomNav'
import EmailVerificationBanner from '@/components/auth/EmailVerificationBanner'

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
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-toast btn-primary">
        Aller au contenu
      </a>
      <PublicMain>
        <PublicHeader />
        <EmailVerificationBanner />
        <main id="contenu" className="flex-1">{children}</main>
        <PublicFooter />
      </PublicMain>
      {/* Mobile bottom navigation — lg:hidden inside component */}
      <MobileBottomNav />
    </>
  )
}

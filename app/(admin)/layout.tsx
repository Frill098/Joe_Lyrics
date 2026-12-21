import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import AdminHeader from '@/components/layout/admin/AdminHeader'
import { requireAdmin } from '@/lib/auth-middleware'

export const metadata: Metadata = {
  title: 'Administration - JoeLyrics',
  description: 'Panneau d\'administration JoeLyrics',
  robots: { index: false, follow: false },
}

// Vérification serveur (en plus du middleware) : rôle relu en base à chaque requête
export const dynamic = 'force-dynamic'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const auth = await requireAdmin()
  if (!auth.authorized) {
    redirect(auth.error === 'Non authentifié' ? '/auth/login?callbackUrl=/admin' : '/')
  }

  return (
    <>
      <AdminHeader />
      <main id="contenu" className="flex-1 min-h-dvh">
        {children}
      </main>
    </>
  )
}

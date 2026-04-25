import type { Metadata } from 'next'
import AdminHeader from '@/components/layout/admin/AdminHeader'

export const metadata: Metadata = {
  title: 'Administration - JoeLyrics',
  description: 'Panneau d\'administration JoeLyrics',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AdminHeader />
      <main className="flex-1 min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
        {children}
      </main>
    </>
  )
}

import type { Metadata } from 'next'
import AdminHeader from '@/components/layout/admin/AdminHeader'
import AdminFooter from '@/components/layout/admin/AdminFooter'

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
      <main className="flex-1 bg-gray-100">{children}</main>
      <AdminFooter />
    </>
  )
}

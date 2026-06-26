'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import StatsTabComponent from '@/components/admin/StatsTab'

export default function StatsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    } else if (status === 'authenticated') {
      // Vérifier si l'utilisateur est admin
      if (session?.user?.role !== 'admin') {
        router.push('/dashboard')
        return
      }
      setLoading(false)
    }
  }, [status, router, session])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <main className="p-4 lg:p-8">
        <StatsTabComponent />
      </main>
    </div>
  )
}

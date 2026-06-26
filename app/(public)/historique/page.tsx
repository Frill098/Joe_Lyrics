'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function HistoriquePage() {
  const router = useRouter()

  useEffect(() => {
    // Rediriger vers le dashboard
    // Le modal sera ouvert via un paramètre URL si nécessaire
    router.push('/dashboard')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4"
             style={{ borderColor: 'var(--primary)' }}></div>
        <p className="theme-text-muted">Redirection...</p>
      </div>
    </div>
  )
}

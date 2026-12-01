'use client'

import { useEffect, useRef, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Loader2 } from 'lucide-react'
import AuthShell, { AuthAlert } from '@/components/auth/AuthShell'
import { apiFetch, getApiError } from '@/lib/api-client'

type Status = 'loading' | 'success' | 'error'

function VerifyEmail() {
  const token = useSearchParams().get('token') ?? ''
  const { status: sessionStatus, update } = useSession()
  const [status, setStatus] = useState<Status>(token ? 'loading' : 'error')
  const [message, setMessage] = useState(token ? '' : 'Ce lien de confirmation est incomplet.')
  // Le jeton est à usage unique : ne l'envoyer qu'une fois (double effet en mode strict)
  const sent = useRef(false)

  useEffect(() => {
    if (!token || sent.current) return
    sent.current = true
    apiFetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(() => setStatus('success'))
      .catch(error => {
        setStatus('error')
        setMessage(getApiError(error, 'La confirmation a échoué. Réessayez plus tard.'))
      })
  }, [token])

  // Rafraîchit la session pour faire disparaître le bandeau de rappel
  useEffect(() => {
    if (status === 'success' && sessionStatus === 'authenticated') void update()
  }, [status, sessionStatus, update])

  if (status === 'loading') {
    return (
      <AuthShell title="Confirmation en cours">
        <p className="flex items-center gap-2 theme-text-muted text-sm" role="status">
          <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Vérification du lien…
        </p>
      </AuthShell>
    )
  }

  if (status === 'success') {
    return (
      <AuthShell title="Adresse confirmée">
        <div className="space-y-6">
          <AuthAlert tone="success">Merci ! Votre adresse email est confirmée.</AuthAlert>
          <Link href={sessionStatus === 'authenticated' ? '/dashboard' : '/auth/login'} className="btn-primary w-full">
            {sessionStatus === 'authenticated' ? 'Aller à mon espace' : 'Se connecter'}
          </Link>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Lien invalide">
      <div className="space-y-6">
        <AuthAlert tone="error">{message}</AuthAlert>
        <p className="theme-text-muted text-sm">
          Connectez-vous : un bandeau vous permet de recevoir un nouveau lien de confirmation.
        </p>
        <Link href="/auth/login?callbackUrl=/dashboard" className="btn-primary w-full">Se connecter</Link>
      </div>
    </AuthShell>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <VerifyEmail />
    </Suspense>
  )
}

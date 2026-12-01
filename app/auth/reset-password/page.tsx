'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { KeyRound, Loader2 } from 'lucide-react'
import AuthShell, { AuthAlert, AuthField } from '@/components/auth/AuthShell'
import PasswordInput from '@/components/auth/PasswordInput'
import { apiErrorMessage, readJson } from '@/lib/api-client'

function ResetPasswordForm() {
  const router = useRouter()
  const token = useSearchParams().get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas')
      return
    }
    setLoading(true)
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, motDePasse: password }),
      })
      if (!response.ok) {
        setError(apiErrorMessage(await readJson(response)) || 'Une erreur est survenue')
        return
      }
      router.push('/auth/login?reset=true')
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <AuthShell title="Lien invalide">
        <p className="theme-text-muted text-sm mb-6">Ce lien de réinitialisation est incomplet ou a expiré.</p>
        <Link href="/auth/forgot-password" className="btn-primary w-full">Faire une nouvelle demande</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Nouveau mot de passe" subtitle="Choisissez un mot de passe que vous n'utilisez nulle part ailleurs.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <AuthAlert tone="error">{error}</AuthAlert>}
        <AuthField id="password" label="Nouveau mot de passe"
                   hint="8 caractères minimum, avec majuscule, minuscule, chiffre et caractère spécial.">
          <PasswordInput id="password" autoComplete="new-password" required aria-describedby="password-hint"
                         value={password} onChange={e => setPassword(e.target.value)} />
        </AuthField>
        <AuthField id="confirm" label="Confirmer le mot de passe">
          <PasswordInput id="confirm" autoComplete="new-password" required
                         value={confirm} onChange={e => setConfirm(e.target.value)} />
        </AuthField>
        <button type="submit" disabled={loading || !password || !confirm} className="btn-primary w-full">
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <KeyRound size={18} aria-hidden="true" />}
          {loading ? 'Enregistrement…' : 'Enregistrer le mot de passe'}
        </button>
      </form>
    </AuthShell>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ResetPasswordForm />
    </Suspense>
  )
}

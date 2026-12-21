'use client'

import { useState, Suspense } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, LogIn } from 'lucide-react'
import AuthShell, { AuthAlert, AuthField } from '@/components/auth/AuthShell'
import PasswordInput from '@/components/auth/PasswordInput'
import { safeInternalPath } from '@/lib/safe-redirect'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // `redirect` accepté pour compatibilité avec d'anciens liens
  const callbackUrl = safeInternalPath(searchParams.get('callbackUrl') ?? searchParams.get('redirect'))
  const notice =
    searchParams.get('registered') === 'true'
      ? 'Compte créé ! Vous pouvez maintenant vous connecter.'
      : searchParams.get('reset') === 'true'
        ? 'Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.'
        : ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)

    try {
      const result = await signIn('credentials', { email: email.trim(), password, redirect: false })

      if (!result || result.error) {
        // Seul le message de limitation est affiché tel quel ; le reste reste générique
        setError(result?.error?.startsWith('Trop de tentatives') ? result.error : 'Email ou mot de passe incorrect')
        return
      }

      const session = await getSession()
      router.push(session?.user?.role === 'admin' && callbackUrl === '/dashboard' ? '/admin' : callbackUrl)
      router.refresh()
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Bon retour !"
      subtitle="Connectez-vous à votre compte JoeLyrics"
      footer={
        <>
          Pas encore de compte ?{' '}
          <Link href="/auth/register" className="font-semibold theme-text-accent hover:underline">
            Créer un compte
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {notice && <AuthAlert tone="success">{notice}</AuthAlert>}
        {error && <AuthAlert tone="error">{error}</AuthAlert>}

        <AuthField id="email" label="Adresse email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="theme-input"
            placeholder="votre@email.com"
          />
        </AuthField>

        <AuthField id="password" label="Mot de passe">
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </AuthField>

        <div className="flex justify-end">
          <Link href="/auth/forgot-password" className="text-sm font-medium theme-text-accent hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>

        <button type="submit" disabled={loading || !email || !password} className="btn-primary w-full">
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
          {loading ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <LoginForm />
    </Suspense>
  )
}

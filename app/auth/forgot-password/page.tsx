'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Loader2, MailCheck, Send } from 'lucide-react'
import AuthShell, { AuthAlert, AuthField } from '@/components/auth/AuthShell'
import { apiErrorMessage, readJson } from '@/lib/api-client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (!response.ok) {
        setError(apiErrorMessage(await readJson(response)) || 'Une erreur est survenue')
        return
      }
      setSent(true)
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const backLink = (
    <Link href="/auth/login" className="inline-flex items-center gap-1 font-semibold theme-text-accent hover:underline">
      <ArrowLeft size={14} aria-hidden="true" /> Retour à la connexion
    </Link>
  )

  if (sent) {
    return (
      <AuthShell title="Vérifiez vos emails" footer={backLink}>
        <div className="text-center py-2" role="status">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-emerald-500/10">
            <MailCheck size={30} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="theme-text-muted text-sm">
            Si un compte existe avec l&apos;adresse <strong className="theme-text">{email}</strong>, vous allez recevoir
            un lien pour choisir un nouveau mot de passe. Il est valable 1 heure.
          </p>
          <p className="theme-text-muted text-xs mt-4">Pensez à vérifier vos courriers indésirables.</p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Mot de passe oublié"
      subtitle="Indiquez votre email : nous vous enverrons un lien pour en choisir un nouveau."
      footer={backLink}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <AuthAlert tone="error">{error}</AuthAlert>}
        <AuthField id="email" label="Adresse email">
          <input id="email" type="email" autoComplete="email" inputMode="email" required
                 value={email} onChange={e => setEmail(e.target.value)} className="theme-input" placeholder="votre@email.com" />
        </AuthField>
        <button type="submit" disabled={loading || !email.trim()} className="btn-primary w-full">
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {loading ? 'Envoi…' : 'Envoyer le lien'}
        </button>
      </form>
    </AuthShell>
  )
}

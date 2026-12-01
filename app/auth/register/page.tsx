'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2, UserPlus, Check, X } from 'lucide-react'
import AuthShell, { AuthAlert, AuthField } from '@/components/auth/AuthShell'
import PasswordInput from '@/components/auth/PasswordInput'
import { apiErrorMessage, readJson } from '@/lib/api-client'

// Mêmes règles que le serveur (lib/validations.ts → passwordSchema)
const PASSWORD_RULES = [
  { label: '8 caractères minimum', test: (p: string) => p.length >= 8 },
  { label: 'Une majuscule', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Une minuscule', test: (p: string) => /[a-z]/.test(p) },
  { label: 'Un chiffre', test: (p: string) => /[0-9]/.test(p) },
  { label: 'Un caractère spécial', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
]

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ nom: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const passwordOk = PASSWORD_RULES.every(rule => rule.test(form.password))
  const confirmMismatch = form.confirmPassword.length > 0 && form.confirmPassword !== form.password

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError('')

    if (!passwordOk) {
      setError('Le mot de passe ne respecte pas toutes les règles')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/utilisateurs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: form.nom.trim(), email: form.email.trim(), motDePasse: form.password }),
      })
      const data = await readJson(response)

      if (!response.ok) {
        setError(apiErrorMessage(data) || 'Une erreur est survenue')
        return
      }

      router.push('/auth/login?registered=true')
    } catch {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Créer un compte"
      subtitle="Rejoignez la communauté JoeLyrics"
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link href="/auth/login" className="font-semibold theme-text-accent hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && <AuthAlert tone="error">{error}</AuthAlert>}

        <AuthField id="nom" label="Nom complet">
          <input id="nom" type="text" autoComplete="name" required maxLength={100}
                 value={form.nom} onChange={update('nom')} className="theme-input" placeholder="Jean Dupont" />
        </AuthField>

        <AuthField id="email" label="Adresse email">
          <input id="email" type="email" autoComplete="email" inputMode="email" required
                 value={form.email} onChange={update('email')} className="theme-input" placeholder="votre@email.com" />
        </AuthField>

        <AuthField id="password" label="Mot de passe">
          <PasswordInput id="password" autoComplete="new-password" required aria-describedby="password-rules"
                         value={form.password} onChange={update('password')} placeholder="••••••••" />
          <ul id="password-rules" className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
            {PASSWORD_RULES.map(rule => {
              const ok = rule.test(form.password)
              return (
                <li key={rule.label} className={`flex items-center gap-1.5 text-xs ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'theme-text-muted'}`}>
                  {ok ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
                  {rule.label}
                  <span className="sr-only">{ok ? ' : respecté' : ' : manquant'}</span>
                </li>
              )
            })}
          </ul>
        </AuthField>

        <AuthField id="confirmPassword" label="Confirmer le mot de passe">
          <PasswordInput id="confirmPassword" autoComplete="new-password" required aria-invalid={confirmMismatch}
                         value={form.confirmPassword} onChange={update('confirmPassword')} placeholder="••••••••" />
          {confirmMismatch && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">Les mots de passe ne correspondent pas</p>
          )}
        </AuthField>

        <button
          type="submit"
          disabled={loading || !form.nom.trim() || !form.email.trim() || !passwordOk || form.password !== form.confirmPassword}
          className="btn-primary w-full"
        >
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
          {loading ? 'Création du compte…' : 'Créer mon compte'}
        </button>
      </form>
    </AuthShell>
  )
}

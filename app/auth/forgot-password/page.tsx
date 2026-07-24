'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, MailCheck, Lightbulb, KeyRound, ArrowLeft } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [resetToken, setResetToken] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // TODO: Implémenter l'envoi d'email de réinitialisation
      await new Promise(resolve => setTimeout(resolve, 1500))
      setSubmitted(true)
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const bgClass = "min-h-screen lg:grid lg:grid-cols-2 bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900"

  const brandPanel = (
    <div className="hidden lg:flex flex-col items-center justify-center px-12 text-white"
         style={{ background: 'linear-gradient(135deg, #40E0D0 0%, #0D9488 50%, #000080 100%)' }}>
      <div className="w-24 h-24 rounded-full flex items-center justify-center mb-8 shadow-2xl bg-white/20">
        <KeyRound size={48} className="text-white" />
      </div>
      <h2 className="text-3xl font-bold mb-3 text-center" style={{ fontFamily: 'Montserrat' }}>JoeLyrics</h2>
      <p className="text-lg text-center mb-4 text-white/80 italic">« Au commencement était la Parole »</p>
      <p className="text-center text-white/70 max-w-sm">Réinitialisez votre mot de passe en toute sécurité pour retrouver l'accès à votre compte.</p>
    </div>
  )

  if (submitted) {
    return (
      <div className={bgClass}>
        <div className="flex items-center justify-center px-6 py-12">
          <div className="max-w-md w-full">
            <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MailCheck size={32} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Email envoyé !</h2>
              <p className="text-gray-600 mb-6">
                Si un compte existe avec l'adresse <strong>{email}</strong>, vous recevrez un email avec les instructions pour réinitialiser votre mot de passe.
              </p>
              <p className="text-sm text-gray-500 mb-6">Vérifiez également votre dossier spam si vous ne voyez pas l'email.</p>
              <Link href="/auth/login" className="inline-block w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all">
                Retour à la connexion
              </Link>
            </div>
          </div>
        </div>
        {brandPanel}
      </div>
    )
  }

  return (
    <div className={bgClass}>
      {/* Colonne gauche : formulaire */}
      <div className="flex flex-col justify-center px-6 py-10 lg:px-12">
        <div className="max-w-md mx-auto w-full">
          {/* Logo et titre */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <KeyRound size={32} className="text-indigo-600" />
              </div>
            </Link>
            <h1 className="text-3xl font-bold text-white mb-2">Mot de passe oublié ?</h1>
            <p className="text-gray-300">Pas de souci, nous allons vous aider</p>
          </div>

          {/* Formulaire */}
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
              )}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Adresse email</label>
                <input
                  id="email" name="email" type="email" required
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="votre@email.com"
                />
                <p className="mt-2 text-sm text-gray-500">Entrez l'adresse email associée à votre compte</p>
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Envoi en cours...' : 'Envoyer le lien de réinitialisation'}
              </button>
            </form>
            <div className="mt-6 text-center">
              <Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900 flex items-center justify-center gap-2">
                <ArrowLeft size={16} /> Retour à la connexion
              </Link>
            </div>
          </div>

          {/* Info supplémentaire */}
          <div className="mt-8 bg-blue-900 bg-opacity-50 rounded-lg p-4 text-white text-sm">
            <p className="flex items-center gap-1 font-semibold mb-2"><Lightbulb size={14} /> Conseil de sécurité</p>
            <p className="text-gray-200">Pour votre sécurité, le lien de réinitialisation expirera dans 1 heure. Si vous ne recevez pas d'email, vérifiez que l'adresse est correcte.</p>
          </div>
        </div>
      </div>

      {brandPanel}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Music2, Heart, Smartphone, Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/utilisateurs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nom: formData.nom,
          email: formData.email,
          mot_de_passe: formData.password,
          role: 'user'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Une erreur est survenue')
        return
      }

      // Rediriger vers la page de connexion
      router.push('/auth/login?registered=true')
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2"
         style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #000080 50%, #0f0f1a 100%)' }}>

      {/* Colonne gauche : formulaire */}
      <div className="flex flex-col justify-center px-6 py-10 lg:px-12">
        <div className="max-w-md mx-auto w-full">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
                 style={{ background: 'linear-gradient(135deg, #40E0D0, #000080)' }}>
              <Music2 size={28} className="text-white" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Montserrat' }}>
            Créer un compte
          </h1>
          <p className="text-gray-300">Rejoignez la communauté JoeLyrics</p>
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                Nom complet
              </label>
              <input
                id="nom"
                name="nom"
                type="text"
                autoComplete="name"
                required
                value={formData.nom}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-gray-900"
                placeholder="Jean Dupont"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Adresse email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-gray-900"
                placeholder="votre@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-gray-900"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <p className="mt-1 text-xs text-gray-500">Au moins 6 caractères</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-gray-900"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                  aria-label={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-start">
              <input
                id="terms"
                type="checkbox"
                required
                className="w-4 h-4 mt-1 text-teal-500 border-gray-300 rounded focus:ring-teal-500"
              />
              <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                J'accepte les{' '}
                <Link href="/terms" className="hover:text-teal-600 underline transition"
                      style={{ color: '#40E0D0' }}>
                  Conditions d'utilisation
                </Link>
                {' '}et la{' '}
                <Link href="/privacy" className="hover:text-teal-600 underline transition"
                      style={{ color: '#40E0D0' }}>
                  Politique de confidentialité
                </Link>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white py-3 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
            >
              {loading ? 'Création du compte...' : 'Créer mon compte'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">Ou s'inscrire avec</span>
            </div>
          </div>

          {/* Social signup */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-sm font-medium text-gray-700">Google</span>
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              <span className="text-sm font-medium text-gray-700">Facebook</span>
            </button>
          </div>

          {/* Lien connexion */}
          <p className="mt-6 text-center text-sm text-gray-600">
            Vous avez déjà un compte ?{' '}
            <Link href="/auth/login" className="font-semibold" style={{ color: '#40E0D0' }}>
              Se connecter
            </Link>
          </p>
        </div>

        {/* Avantages (mobile only, grid responsive) */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center lg:hidden">
          <div className="text-white">
            <div className="flex justify-center mb-1"><Music2 size={24} className="text-teal-400" /></div>
            <p className="text-xs">Paroles synchronisées</p>
          </div>
          <div className="text-white">
            <div className="flex justify-center mb-1"><Heart size={24} className="text-teal-400" /></div>
            <p className="text-xs">Favoris illimités</p>
          </div>
          <div className="text-white">
            <div className="flex justify-center mb-1"><Smartphone size={24} className="text-teal-400" /></div>
            <p className="text-xs">Accès mobile</p>
          </div>
        </div>
        </div>{/* end max-w-md */}
      </div>{/* end col gauche */}

      {/* Colonne droite : panneau de marque (desktop uniquement) */}
      <div className="hidden lg:flex flex-col items-center justify-center px-12 text-white"
           style={{ background: 'linear-gradient(135deg, #40E0D0 0%, #0D9488 50%, #000080 100%)' }}>
        <div className="w-24 h-24 rounded-full flex items-center justify-center mb-8 shadow-2xl bg-white/20">
          <Music2 size={48} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold mb-3 text-center" style={{ fontFamily: 'Montserrat' }}>JoeLyrics</h2>
        <p className="text-lg text-center mb-10 text-white/80 italic">« Au commencement était la Parole »</p>
        <div className="space-y-6 w-full max-w-xs">
          <div className="flex items-center gap-4 bg-white/10 rounded-2xl p-4">
            <Music2 size={28} className="text-white flex-shrink-0" />
            <div>
              <p className="font-semibold">Paroles synchronisées</p>
              <p className="text-sm text-white/70">Suivez les lyrics en temps réel</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/10 rounded-2xl p-4">
            <Heart size={28} className="text-white flex-shrink-0" />
            <div>
              <p className="font-semibold">Favoris illimités</p>
              <p className="text-sm text-white/70">Sauvegardez vos chansons préférées</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-white/10 rounded-2xl p-4">
            <Smartphone size={28} className="text-white flex-shrink-0" />
            <div>
              <p className="font-semibold">Accès mobile</p>
              <p className="text-sm text-white/70">Disponible sur tous vos appareils</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

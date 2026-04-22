'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { X, Mail, Lock, User, Loader2 } from 'lucide-react'
import { useToast } from '@/lib/toast'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const router = useRouter()
  const toast = useToast()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loading, setLoading] = useState(false)

  // Form states
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (mode === 'register') {
        // Inscription
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom, email, password })
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Erreur lors de l\'inscription')
        }

        toast.success('Compte créé avec succès !')
        
        // Connexion automatique après inscription
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false
        })

        if (result?.error) {
          throw new Error('Erreur lors de la connexion')
        }

        router.refresh()
        onClose()
      } else {
        // Connexion
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false
        })

        if (result?.error) {
          throw new Error('Email ou mot de passe incorrect')
        }

        toast.success('Connexion réussie !')
        router.refresh()
        onClose()
      }
    } catch (error: any) {
      toast.error(error.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login')
    setNom('')
    setEmail('')
    setPassword('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md glass-card p-8 animate-scale-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
          style={{ color: '#708090' }}
        >
          <X size={20} />
        </button>

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
               style={{ background: 'linear-gradient(135deg, #40E0D0, #000080)' }}>
            <User size={28} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold" style={{ fontFamily: 'Montserrat', color: '#000080' }}>
            {mode === 'login' ? 'Connexion' : 'Inscription'}
          </h2>
          <p className="text-sm mt-2" style={{ color: '#708090' }}>
            {mode === 'login' 
              ? 'Accédez à vos favoris et commentaires' 
              : 'Créez votre compte JoeLyrics'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#000080' }}>
                Nom complet
              </label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#708090' }} />
                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 transition-all"
                  style={{ 
                    borderColor: 'rgba(64,224,208,0.3)',
                    background: 'rgba(255,255,255,0.8)'
                  }}
                  placeholder="Votre nom"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#000080' }}>
              Email
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#708090' }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  borderColor: 'rgba(64,224,208,0.3)',
                  background: 'rgba(255,255,255,0.8)'
                }}
                placeholder="votre@email.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#000080' }}>
              Mot de passe
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#708090' }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  borderColor: 'rgba(64,224,208,0.3)',
                  background: 'rgba(255,255,255,0.8)'
                }}
                placeholder="••••••••"
                required
                minLength={8}
              />
            </div>
            {mode === 'register' && (
              <p className="text-xs mt-1" style={{ color: '#708090' }}>
                Minimum 8 caractères
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #30D5C8)' }}
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
          </button>
        </form>

        {/* Toggle mode */}
        <div className="mt-6 text-center">
          <button
            onClick={toggleMode}
            className="text-sm font-medium transition-colors"
            style={{ color: '#40E0D0' }}
          >
            {mode === 'login' 
              ? "Pas encore de compte ? S'inscrire" 
              : 'Déjà un compte ? Se connecter'}
          </button>
        </div>

        {/* Forgot password */}
        {mode === 'login' && (
          <div className="mt-4 text-center">
            <button
              onClick={() => router.push('/auth/forgot-password')}
              className="text-xs transition-colors"
              style={{ color: '#708090' }}
            >
              Mot de passe oublié ?
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

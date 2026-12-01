'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/lib/toast'
import { User, Mail, Eye, EyeOff, Shield, Trash2, Camera, Loader2 } from 'lucide-react'
import { uploadImage, validateImageFile } from '@/lib/upload-client'
import { apiErrorMessage } from '@/lib/api-client'
import { passwordProblems } from '@/lib/password-rules'

export default function SettingsPage() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'preferences'>('profile')

  // Profile form
  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Password form
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Preferences
  const [prefs, setPrefs] = useState({
    notifications: false,
    autoplay: true,
    showLyrics: true
  })

  // Delete account modal
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    if (!session) {
      router.push('/auth/login')
      return
    }

    loadUserData()
    loadPreferences()
  }, [session])

  const loadUserData = async () => {
    if (!session?.user?.id) return
    setDataLoading(true)
    try {
      const response = await fetch(`/api/utilisateurs/${session.user.id}`)
      if (response.ok) {
        const data = await response.json()
        const user = data.data
        setNom(user.nom || '')
        setEmail(user.email || '')
        setBio(user.bio || '')
        setProfilePhoto(user.photo_profil || null)
      }
    } catch (error) {
      console.error('Erreur chargement données:', error)
    } finally {
      setDataLoading(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !session?.user?.id) return

    setLoading(true)
    try {
      const invalid = validateImageFile(file)
      if (invalid) throw new Error(invalid)
      const result = await uploadImage('avatar', file)

      // Sauvegarder l'URL en DB
      const response = await fetch(`/api/utilisateurs/${session.user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photo_profil: result.url })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde')
      }

      setProfilePhoto(result.url)
      await update() // Rafraîchir la session
      toast.success('Photo de profil mise à jour')
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de l\'upload')
    } finally {
      setLoading(false)
    }
  }

  const loadPreferences = () => {
    const saved = localStorage.getItem('joelyrics_prefs')
    if (saved) {
      setPrefs(JSON.parse(saved))
    }
  }

  const updatePref = (key: string, value: boolean) => {
    const updated = { ...prefs, [key]: value }
    setPrefs(updated)
    localStorage.setItem('joelyrics_prefs', JSON.stringify(updated))
    toast.success('Préférence enregistrée')
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session?.user?.id) return

    setLoading(true)

    try {
      const response = await fetch(`/api/utilisateurs/${session.user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, email, bio })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la mise à jour')
      }

      toast.success('Profil mis à jour avec succès')
      // Rafraîchir la session pour mettre à jour le nom et l'email partout
      await update()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la mise à jour')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }

    const passwordProblem = passwordProblems(newPassword)[0]
    if (passwordProblem) {
      toast.error(passwordProblem)
      return
    }

    if (!currentPassword) {
      toast.error('Le mot de passe actuel est requis')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/utilisateurs/${session?.user?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          motDePasse: newPassword,
          currentPassword: currentPassword
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors du changement de mot de passe')
      }

      toast.success('Mot de passe modifié avec succès')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors du changement de mot de passe')
    } finally {
      setLoading(false)
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--primary)]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 theme-text">Paramètres</h1>
          <p className="theme-text-muted">Gérez votre compte et vos préférences</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 theme-divider border-b">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-3 font-semibold transition-colors ${
              activeTab === 'profile'
                ? 'theme-text-accent border-b-2 border-[var(--primary-text)]'
                : 'theme-text-muted hover:text-[var(--text-primary)]'
            }`}
          >
            Profil
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`px-4 py-3 font-semibold transition-colors ${
              activeTab === 'password'
                ? 'theme-text-accent border-b-2 border-[var(--primary-text)]'
                : 'theme-text-muted hover:text-[var(--text-primary)]'
            }`}
          >
            Mot de passe
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`px-4 py-3 font-semibold transition-colors ${
              activeTab === 'preferences'
                ? 'theme-text-accent border-b-2 border-[var(--primary-text)]'
                : 'theme-text-muted hover:text-[var(--text-primary)]'
            }`}
          >
            Préférences
          </button>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && dataLoading ? (
          <div className="space-y-6 animate-pulse">
            <div className="theme-card p-6 h-32 rounded-2xl" style={{ background: 'var(--bg-surface)' }} />
            <div className="theme-card p-6 h-64 rounded-2xl" style={{ background: 'var(--bg-surface)' }} />
          </div>
        ) : activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Avatar Section */}
            <div className="theme-card p-6">
              <div className="flex items-center gap-6">
                <div 
                  className="relative w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-white flex-shrink-0 cursor-pointer group"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {profilePhoto ? (
                    <img src={profilePhoto} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span>{session?.user?.name?.charAt(0).toUpperCase()}</span>
                  )}
                  {/* Overlay spinner pendant upload, sinon overlay hover */}
                  {loading ? (
                    <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
                      <Loader2 size={24} className="text-white animate-spin" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Camera size={24} className="text-white" />
                    </div>
                  )}
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    className="hidden"
                    onChange={handleAvatarUpload}
                    disabled={loading}
                  />
                </div>
                <div>
                  <p className="theme-text font-bold text-2xl">{session?.user?.name}</p>
                  <p className="theme-text-muted text-sm">{session?.user?.email}</p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium"
                        style={{ background: 'rgba(13, 148, 136, 0.15)', color: 'var(--primary-text)' }}>
                    {session?.user?.role === 'admin' ? 'Administrateur' : 'Membre'}
                  </span>
                  <p className="text-xs theme-text-faint mt-2">Cliquez sur l'avatar pour changer la photo</p>
                </div>
              </div>
            </div>

            {/* Profile Form */}
            <div className="theme-card p-6">
              <h2 className="text-2xl font-bold mb-6 theme-text">Informations du profil</h2>
              
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2 theme-text flex items-center gap-2">
                    <User size={16} />
                    Nom
                  </label>
                  <input
                    type="text"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    className="theme-input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 theme-text flex items-center gap-2">
                    <Mail size={16} />
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="theme-input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 theme-text">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={4}
                    className="theme-input resize-none"
                    placeholder="Parlez-nous de vous..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 text-white"
                  style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                >
                  {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === 'password' && (
          <div className="theme-card p-6">
            <h2 className="text-2xl font-bold mb-6 theme-text">Changer le mot de passe</h2>
            
            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 theme-text">Mot de passe actuel</label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="theme-input pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-muted hover:text-[var(--text-primary)]"
                  >
                    {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 theme-text">Nouveau mot de passe</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="theme-input pr-12"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-muted hover:text-[var(--text-primary)]"
                  >
                    {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <p className="text-xs theme-text-faint mt-1">
                  Minimum 8 caractères
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 theme-text">Confirmer le mot de passe</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="theme-input pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 theme-text-muted hover:text-[var(--text-primary)]"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 text-white"
                style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
              >
                {loading ? 'Modification...' : 'Changer le mot de passe'}
              </button>
            </form>
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <div className="theme-card p-6">
              <h2 className="text-2xl font-bold mb-6 theme-text">Préférences</h2>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between py-4 theme-divider border-b">
                  <div>
                    <h3 className="font-semibold theme-text">Notifications par email</h3>
                    <p className="text-sm theme-text-muted">Recevoir des notifications sur les nouveautés</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={prefs.notifications}
                      onChange={(e) => updatePref('notifications', e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-[var(--bg-surface-2)] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[var(--primary)]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary)]"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between py-4 theme-divider border-b">
                  <div>
                    <h3 className="font-semibold theme-text">Lecture automatique</h3>
                    <p className="text-sm theme-text-muted">Lancer automatiquement la vidéo YouTube</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={prefs.autoplay}
                      onChange={(e) => updatePref('autoplay', e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-[var(--bg-surface-2)] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[var(--primary)]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary)]"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between py-4">
                  <div>
                    <h3 className="font-semibold theme-text">Afficher les paroles</h3>
                    <p className="text-sm theme-text-muted">Afficher automatiquement les paroles synchronisées</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={prefs.showLyrics}
                      onChange={(e) => updatePref('showLyrics', e.target.checked)}
                    />
                    <div className="w-11 h-6 bg-[var(--bg-surface-2)] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[var(--primary)]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary)]"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Zone dangereuse — un administrateur ne peut pas supprimer son propre compte */}
            {session?.user?.role !== 'admin' && (
            <div className="rounded-xl p-6 border border-red-500/30"
                 style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
              <div className="flex items-start gap-3 mb-4">
                <Shield className="text-red-400 flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="text-red-400 font-bold text-lg mb-1">Zone dangereuse</h3>
                  <p className="theme-text-muted text-sm">
                    La suppression de votre compte est irréversible. Toutes vos données (favoris, commentaires, historique) seront supprimées définitivement.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 border border-red-500 text-red-400 rounded-lg hover:bg-red-500/10 transition text-sm font-medium flex items-center gap-2"
              >
                <Trash2 size={16} />
                Supprimer mon compte
              </button>
            </div>
            )}
          </div>
        )}

        {/* Delete Account Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="theme-card shadow-2xl max-w-md w-full border border-red-500/30 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold theme-text">Supprimer le compte</h3>
                  <p className="text-sm theme-text-muted">Action irréversible</p>
                </div>
              </div>
              
              <p className="theme-text mb-6">
                Êtes-vous absolument sûr de vouloir supprimer votre compte ? Cette action est <span className="font-bold text-red-400">définitive et irréversible</span>.
              </p>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 theme-card theme-hover rounded-lg transition"
                >
                  Annuler
                </button>
                <button
                  onClick={async () => {
                    if (!session?.user?.id) return
                    
                    try {
                      const response = await fetch(`/api/utilisateurs/${session.user.id}`, {
                        method: 'DELETE'
                      })

                      if (response.ok) {
                        toast.success('Compte supprimé')
                        // Déconnexion et redirection
                        window.location.href = '/auth/login'
                      } else {
                        toast.error('Erreur lors de la suppression')
                      }
                    } catch (error) {
                      toast.error('Erreur lors de la suppression')
                    }
                    setShowDeleteModal(false)
                  }}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition font-semibold"
                >
                  Supprimer définitivement
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

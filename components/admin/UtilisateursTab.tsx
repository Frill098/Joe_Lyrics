'use client'

import { useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'
import { Search, Shield, UserCog, Trash2, Crown, Loader2, X } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { apiErrorMessage, readJson } from '@/lib/api-client'
import PasswordInput from '@/components/auth/PasswordInput'

interface Utilisateur {
  id_utilisateur: number
  nom: string
  email: string
  role: 'admin' | 'user'
  date_inscription: string
  _count?: { commentaires: number; favoris: number; abonnements: number }
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })

export default function UtilisateursTab() {
  const toast = useToast()
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [transferTarget, setTransferTarget] = useState<Utilisateur | null>(null)

  const fetchUtilisateurs = useCallback(async () => {
    setLoadError(false)
    try {
      const response = await fetch('/api/utilisateurs')
      if (!response.ok) throw new Error()
      const data = await response.json()
      setUtilisateurs(data.data || [])
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUtilisateurs()
  }, [fetchUtilisateurs])

  const handleDeleteUser = async (user: Utilisateur) => {
    if (!window.confirm(`Supprimer définitivement le compte de « ${user.nom} » ? Ses favoris, playlists et commentaires seront supprimés.`)) {
      return
    }
    const response = await fetch(`/api/utilisateurs/${user.id_utilisateur}`, { method: 'DELETE' })
    if (response.ok) {
      toast.success('Utilisateur supprimé')
      setUtilisateurs(prev => prev.filter(u => u.id_utilisateur !== user.id_utilisateur))
    } else {
      toast.error(apiErrorMessage(await readJson(response)) || 'Erreur lors de la suppression')
    }
  }

  const term = searchTerm.trim().toLowerCase()
  const filtered = term
    ? utilisateurs.filter(u => u.nom.toLowerCase().includes(term) || u.email.toLowerCase().includes(term))
    : utilisateurs
  const admin = utilisateurs.find(u => u.role === 'admin')

  if (loading) {
    return (
      <div className="flex justify-center py-12" role="status">
        <Loader2 className="animate-spin theme-text-accent" size={28} aria-hidden="true" />
        <span className="sr-only">Chargement…</span>
      </div>
    )
  }

  if (loadError) {
    return (
      <div role="alert" className="theme-card p-8 text-center">
        <p className="theme-text mb-4">Impossible de charger les utilisateurs.</p>
        <button type="button" onClick={fetchUtilisateurs} className="btn-secondary">Réessayer</button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl lg:text-3xl font-bold theme-text mb-2">Utilisateurs</h1>
      <p className="theme-text-muted mb-6 text-sm">
        La plateforme n&apos;a qu&apos;<strong>un seul administrateur</strong>
        {admin ? <> : {admin.nom}</> : null}. Pour le changer, transférez votre rôle à un autre utilisateur.
      </p>

      <div className="grid grid-cols-2 gap-3 mb-6 max-w-md">
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted">Comptes</p>
          <p className="text-2xl font-bold theme-text">{utilisateurs.length}</p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted">Inscrits ce mois-ci</p>
          <p className="text-2xl font-bold theme-text">
            {utilisateurs.filter(u => Date.now() - new Date(u.date_inscription).getTime() < 30 * 86_400_000).length}
          </p>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted" size={18} aria-hidden="true" />
        <label htmlFor="user-search" className="sr-only">Rechercher un utilisateur</label>
        <input
          id="user-search"
          type="search"
          placeholder="Rechercher par nom ou email…"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="theme-input !pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="theme-card p-8 text-center theme-text-muted">Aucun utilisateur ne correspond à la recherche.</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map(user => {
            const isAdmin = user.role === 'admin'
            return (
              <li key={user.id_utilisateur} className="theme-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-br from-teal-600 to-teal-400 text-white font-semibold" aria-hidden="true">
                    {user.nom.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold theme-text truncate flex items-center gap-2">
                      {user.nom}
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                        isAdmin ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-teal-500/10 text-teal-700 dark:text-teal-300'
                      }`}>
                        {isAdmin ? <Shield size={12} aria-hidden="true" /> : <UserCog size={12} aria-hidden="true" />}
                        {isAdmin ? 'Admin' : 'Utilisateur'}
                      </span>
                    </p>
                    <p className="text-sm theme-text-muted truncate">{user.email}</p>
                    <p className="text-xs theme-text-faint">
                      Inscrit le {formatDate(user.date_inscription)}
                      {user._count && ` · ${user._count.commentaires} commentaire(s) · ${user._count.favoris} favori(s)`}
                    </p>
                  </div>
                </div>

                {!isAdmin && (
                  <div className="flex gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => setTransferTarget(user)}
                      className="btn-secondary !min-h-[40px] !py-2 text-sm flex-1 sm:flex-none"
                    >
                      <Crown size={16} aria-hidden="true" /> Transférer le rôle admin
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(user)}
                      className="btn-ghost !min-h-[40px] !py-2 !text-red-600 dark:!text-red-400"
                      aria-label={`Supprimer ${user.nom}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {transferTarget && (
        <TransferAdminDialog target={transferTarget} onClose={() => setTransferTarget(null)} />
      )}
    </div>
  )
}

function TransferAdminDialog({ target, onClose }: { target: Utilisateur; onClose: () => void }) {
  const toast = useToast()
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !submitting && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, submitting])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      const response = await fetch(`/api/utilisateurs/${target.id_utilisateur}/transfert-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: password }),
      })
      const data = await readJson(response)
      if (!response.ok) {
        setError(apiErrorMessage(data) || 'Transfert impossible')
        return
      }
      toast.success(`${target.nom} est maintenant l'administrateur`)
      // L'ancien admin n'a plus accès : reconnexion pour rafraîchir la session
      await signOut({ callbackUrl: '/auth/login' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-modal flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
         role="dialog" aria-modal="true" aria-labelledby="transfer-title">
      <form onSubmit={handleSubmit} className="theme-card w-full sm:max-w-md !rounded-b-none sm:!rounded-2xl p-6 pb-safe animate-scale-in">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 id="transfer-title" className="text-lg font-bold theme-text">Transférer le rôle d&apos;administrateur</h2>
          <button type="button" onClick={onClose} className="btn-ghost !min-h-[36px] !p-2" aria-label="Fermer">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="text-sm theme-text-muted mb-4">
          <strong className="theme-text">{target.nom}</strong> ({target.email}) deviendra l&apos;unique administrateur.
          Vous redeviendrez simple utilisateur et serez déconnecté.
        </p>
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mb-3">{error}</p>}
        <label htmlFor="transfer-password" className="block text-sm font-medium theme-text mb-1.5">
          Votre mot de passe (confirmation)
        </label>
        <PasswordInput id="transfer-password" autoComplete="current-password" required autoFocus
                       value={password} onChange={e => setPassword(e.target.value)} />
        <div className="flex justify-end gap-2 mt-6">
          <button type="button" onClick={onClose} className="btn-ghost">Annuler</button>
          <button type="submit" disabled={submitting || !password} className="btn-primary">
            {submitting ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Crown size={16} aria-hidden="true" />}
            Transférer
          </button>
        </div>
      </form>
    </div>
  )
}

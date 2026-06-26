'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useToast } from '@/lib/toast'
import { Search, UserCog, Shield, ShieldOff, Trash2 } from 'lucide-react'

interface Utilisateur {
  id_utilisateur: number
  nom: string
  email: string
  role: 'admin' | 'user'
  date_inscription: string
  _count?: {
    ecoutes: number
    commentaires: number
    favoris: number
  }
}

export default function UtilisateursTab() {
  const toast = useToast()
  const { data: session } = useSession()
  const currentUserId = session?.user?.id ? parseInt(session.user.id) : null
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchUtilisateurs()
  }, [])

  const fetchUtilisateurs = async () => {
    try {
      const response = await fetch('/api/utilisateurs')
      if (response.ok) {
        const data = await response.json()
        setUtilisateurs(data.data || [])
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des utilisateurs')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleRole = async (userId: number, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    
    try {
      const response = await fetch(`/api/utilisateurs/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      })

      if (response.ok) {
        toast.success(`Rôle modifié en ${newRole}`)
        fetchUtilisateurs()
      } else {
        toast.error('Erreur lors de la modification du rôle')
      }
    } catch (error) {
      toast.error('Erreur lors de la modification du rôle')
    }
  }

  const handleDeleteUser = async (userId: number, userName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${userName}" ?`)) {
      return
    }

    try {
      const response = await fetch(`/api/utilisateurs/${userId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Utilisateur supprimé')
        fetchUtilisateurs()
      } else {
        toast.error('Erreur lors de la suppression')
      }
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const filteredUtilisateurs = utilisateurs.filter(u =>
    u.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold theme-text">Gestion des Utilisateurs</h1>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 theme-text-muted" size={20} />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl theme-input"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Total utilisateurs</p>
          <p className="text-2xl font-bold theme-text">{utilisateurs.length}</p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Administrateurs</p>
          <p className="text-2xl font-bold theme-text">
            {utilisateurs.filter(u => u.role === 'admin').length}
          </p>
        </div>
        <div className="theme-card p-4">
          <p className="text-sm theme-text-muted mb-1">Utilisateurs</p>
          <p className="text-2xl font-bold theme-text">
            {utilisateurs.filter(u => u.role === 'user').length}
          </p>
        </div>
      </div>

      {/* Users Table (desktop) */}
      <div className="theme-card overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="theme-divider border-b">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Utilisateur</th>
                <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Email</th>
                <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Rôle</th>
                <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Inscription</th>
                <th className="px-6 py-4 text-left text-sm font-semibold theme-text">Activité</th>
                <th className="px-6 py-4 text-right text-sm font-semibold theme-text">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y theme-divider">
              {filteredUtilisateurs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center theme-text-muted">
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                filteredUtilisateurs.map((user) => (
                  <tr key={user.id_utilisateur} className="theme-hover">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                             style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                          {user.nom.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium theme-text">{user.nom}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 theme-text-muted text-sm">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                        user.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {user.role === 'admin' ? <Shield size={12} /> : <UserCog size={12} />}
                        {user.role === 'admin' ? 'Admin' : 'Utilisateur'}
                      </span>
                    </td>
                    <td className="px-6 py-4 theme-text-muted text-sm">
                      {formatDate(user.date_inscription)}
                    </td>
                    <td className="px-6 py-4 theme-text-muted text-sm">
                      {user._count ? (
                        <div className="flex gap-3 text-xs">
                          <span>{user._count.ecoutes} écoutes</span>
                          <span>{user._count.commentaires} comm.</span>
                        </div>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {user.id_utilisateur !== currentUserId && (
                          <button
                            onClick={() => handleToggleRole(user.id_utilisateur, user.role)}
                            className="p-2 rounded-lg theme-hover transition-colors"
                            title={user.role === 'admin' ? 'Rétrograder' : 'Promouvoir admin'}
                          >
                            {user.role === 'admin' ? (
                              <ShieldOff size={18} className="text-orange-500" />
                            ) : (
                              <Shield size={18} className="text-purple-500" />
                            )}
                          </button>
                        )}
                        {user.id_utilisateur !== currentUserId && (
                          <button
                            onClick={() => handleDeleteUser(user.id_utilisateur, user.nom)}
                            className="p-2 rounded-lg theme-hover transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={18} className="text-red-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users Cards (mobile) */}
      <div className="md:hidden space-y-3">
        {filteredUtilisateurs.length === 0 ? (
          <div className="theme-card p-6 text-center theme-text-muted">
            Aucun utilisateur trouvé
          </div>
        ) : (
          filteredUtilisateurs.map((user) => (
            <div key={user.id_utilisateur} className="theme-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
                       style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                    {user.nom.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium theme-text truncate">{user.nom}</p>
                    <p className="theme-text-muted text-sm truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {user.id_utilisateur !== currentUserId && (
                    <button
                      onClick={() => handleToggleRole(user.id_utilisateur, user.role)}
                      className="p-2 rounded-lg theme-hover transition-colors"
                      title={user.role === 'admin' ? 'Rétrograder' : 'Promouvoir admin'}
                    >
                      {user.role === 'admin' ? (
                        <ShieldOff size={18} className="text-orange-500" />
                      ) : (
                        <Shield size={18} className="text-purple-500" />
                      )}
                    </button>
                  )}
                  {user.id_utilisateur !== currentUserId && (
                    <button
                      onClick={() => handleDeleteUser(user.id_utilisateur, user.nom)}
                      className="p-2 rounded-lg theme-hover transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 size={18} className="text-red-500" />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center flex-wrap gap-2 mt-3">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                  user.role === 'admin'
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'bg-blue-500/20 text-blue-400'
                }`}>
                  {user.role === 'admin' ? <Shield size={12} /> : <UserCog size={12} />}
                  {user.role === 'admin' ? 'Admin' : 'Utilisateur'}
                </span>
                <span className="text-xs theme-text-muted">
                  Inscrit le {formatDate(user.date_inscription)}
                </span>
              </div>
              {user._count && (
                <div className="flex gap-3 text-xs theme-text-muted mt-2">
                  <span>{user._count.ecoutes} écoutes</span>
                  <span>{user._count.commentaires} comm.</span>
                  <span>{user._count.favoris} favoris</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

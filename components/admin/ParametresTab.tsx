'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import { Settings, Save, Plus, Trash2, RefreshCw } from 'lucide-react'

interface Parametre {
  id_parametre: number
  cle: string
  valeur: string
  label: string | null
  groupe: string
  description: string | null
  date_maj: string
}

interface ParametresGroupes {
  [groupe: string]: Parametre[]
}

const GROUPES_DEFAUT = ['general', 'apparence', 'actualites', 'notifications']

const PARAMETRES_DEFAUT = [
  {
    cle: 'site_nom',
    valeur: 'JoeLyrics',
    label: 'Nom du site',
    groupe: 'general',
    description: 'Nom affiché dans le titre et l\'en-tête'
  },
  {
    cle: 'site_description',
    valeur: 'Plateforme de paroles gospel béninois',
    label: 'Description du site',
    groupe: 'general',
    description: 'Description pour le SEO'
  },
  {
    cle: 'site_maintenance',
    valeur: 'false',
    label: 'Mode maintenance',
    groupe: 'general',
    description: 'Activer le mode maintenance (true/false)'
  },
  {
    cle: 'theme_couleur_primaire',
    valeur: '#40E0D0',
    label: 'Couleur primaire',
    groupe: 'apparence',
    description: 'Couleur principale du thème (hex)'
  },
  {
    cle: 'actualites_source_externe',
    valeur: 'false',
    label: 'Actualités externes',
    groupe: 'actualites',
    description: 'Activer les actualités externes (true/false)'
  },
  {
    cle: 'actualites_api_key',
    valeur: '',
    label: 'Clé API actualités',
    groupe: 'actualites',
    description: 'Clé API pour GNews ou autre service'
  },
]

export default function ParametresTab() {
  const toast = useToast()
  const [parametres, setParametres] = useState<Parametre[]>([])
  const [parametresGroupes, setParametresGroupes] = useState<ParametresGroupes>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editedValues, setEditedValues] = useState<Record<string, string>>({})
  const [showAddModal, setShowAddModal] = useState(false)
  const [newParam, setNewParam] = useState({
    cle: '',
    valeur: '',
    label: '',
    groupe: 'general',
    description: ''
  })

  useEffect(() => {
    fetchParametres()
  }, [])

  const fetchParametres = async () => {
    try {
      const response = await fetch('/api/parametres')
      if (response.ok) {
        const data = await response.json()
        setParametres(data.data.parametres)
        setParametresGroupes(data.data.parametresGroupes)
        
        // Initialiser editedValues
        const values: Record<string, string> = {}
        data.data.parametres.forEach((p: Parametre) => {
          values[p.cle] = p.valeur
        })
        setEditedValues(values)
      } else {
        toast.error('Erreur lors du chargement des paramètres')
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des paramètres')
    } finally {
      setLoading(false)
    }
  }

  const handleValueChange = (cle: string, valeur: string) => {
    setEditedValues(prev => ({
      ...prev,
      [cle]: valeur
    }))
  }

  const handleSave = async (parametre: Parametre) => {
    const newValue = editedValues[parametre.cle]
    if (newValue === parametre.valeur) {
      toast.info('Aucune modification')
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/parametres/${parametre.cle}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ valeur: newValue })
      })

      if (response.ok) {
        toast.success('Paramètre enregistré')
        fetchParametres()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Erreur lors de l\'enregistrement')
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de l\'enregistrement')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAll = async () => {
    setSaving(true)
    try {
      const promises = parametres.map(async (param) => {
        const newValue = editedValues[param.cle]
        if (newValue !== param.valeur) {
          return fetch(`/api/parametres/${param.cle}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ valeur: newValue })
          })
        }
      })

      await Promise.all(promises.filter(Boolean))
      toast.success('Tous les paramètres ont été enregistrés')
      fetchParametres()
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de l\'enregistrement')
    } finally {
      setSaving(false)
    }
  }

  const handleAddParameter = async () => {
    if (!newParam.cle || !newParam.valeur) {
      toast.error('La clé et la valeur sont requises')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/parametres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newParam)
      })

      if (response.ok) {
        toast.success('Paramètre créé')
        setShowAddModal(false)
        setNewParam({
          cle: '',
          valeur: '',
          label: '',
          groupe: 'general',
          description: ''
        })
        fetchParametres()
      } else {
        const error = await response.json()
        toast.error(error.error || 'Erreur lors de la création')
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la création')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cle: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce paramètre ?')) {
      return
    }

    try {
      const response = await fetch(`/api/parametres?cle=${cle}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Paramètre supprimé')
        fetchParametres()
      } else {
        toast.error('Erreur lors de la suppression')
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const initializeDefaultParams = async () => {
    setSaving(true)
    try {
      const promises = PARAMETRES_DEFAUT.map(param =>
        fetch('/api/parametres', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(param)
        })
      )

      await Promise.all(promises)
      toast.success('Paramètres par défaut initialisés')
      fetchParametres()
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de l\'initialisation')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="theme-text-muted">Chargement des paramètres...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold theme-text flex items-center gap-3">
          <Settings className="theme-text-accent" />
          Paramètres de l'Application
        </h1>
        <div className="flex gap-2">
          <button
            onClick={fetchParametres}
            disabled={saving}
            className="px-4 py-2 rounded-lg theme-card theme-hover text-sm flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-lg theme-card theme-hover text-sm flex items-center gap-2"
          >
            <Plus size={16} />
            Ajouter
          </button>
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:from-teal-600 hover:to-cyan-600 text-sm flex items-center gap-2"
          >
            <Save size={16} />
            {saving ? 'Enregistrement...' : 'Tout enregistrer'}
          </button>
        </div>
      </div>

      {parametres.length === 0 ? (
        <div className="theme-card p-8 text-center">
          <Settings size={48} className="mx-auto mb-4 theme-text-muted" />
          <p className="theme-text-muted mb-4">Aucun paramètre configuré</p>
          <button
            onClick={initializeDefaultParams}
            disabled={saving}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:from-teal-600 hover:to-cyan-600"
          >
            Initialiser les paramètres par défaut
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {GROUPES_DEFAUT.map(groupe => {
            const params = parametresGroupes[groupe] || []
            if (params.length === 0) return null

            return (
              <div key={groupe} className="theme-card p-6">
                <h2 className="text-xl font-bold theme-text mb-4 capitalize">
                  {groupe}
                </h2>
                <div className="space-y-4">
                  {params.map(param => (
                    <div key={param.cle} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <label className="block font-semibold theme-text mb-1">
                            {param.label || param.cle}
                          </label>
                          {param.description && (
                            <p className="text-sm theme-text-muted mb-2">
                              {param.description}
                            </p>
                          )}
                          <div className="flex gap-2">
                            {param.cle.includes('maintenance') || param.cle.includes('externe') ? (
                              <select
                                value={editedValues[param.cle] || param.valeur}
                                onChange={(e) => handleValueChange(param.cle, e.target.value)}
                                className="flex-1 px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                              >
                                <option value="true">Activé</option>
                                <option value="false">Désactivé</option>
                              </select>
                            ) : param.cle.includes('couleur') ? (
                              <input
                                type="color"
                                value={editedValues[param.cle] || param.valeur}
                                onChange={(e) => handleValueChange(param.cle, e.target.value)}
                                className="w-20 h-10 rounded-lg border border-gray-300 dark:border-gray-600"
                              />
                            ) : (
                              <input
                                type="text"
                                value={editedValues[param.cle] || param.valeur}
                                onChange={(e) => handleValueChange(param.cle, e.target.value)}
                                className="flex-1 px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                                placeholder={param.label || param.cle}
                              />
                            )}
                            <button
                              onClick={() => handleSave(param)}
                              disabled={saving || editedValues[param.cle] === param.valeur}
                              className="px-4 py-2 rounded-lg bg-teal-500 text-white hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Save size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(param.cle)}
                              className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <p className="text-xs theme-text-faint mt-1">
                            Clé: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{param.cle}</code>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {/* Autres groupes */}
          {Object.keys(parametresGroupes).filter(g => !GROUPES_DEFAUT.includes(g)).map(groupe => {
            const params = parametresGroupes[groupe]
            return (
              <div key={groupe} className="theme-card p-6">
                <h2 className="text-xl font-bold theme-text mb-4 capitalize">
                  {groupe}
                </h2>
                <div className="space-y-4">
                  {params.map(param => (
                    <div key={param.cle} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <label className="block font-semibold theme-text mb-1">
                            {param.label || param.cle}
                          </label>
                          {param.description && (
                            <p className="text-sm theme-text-muted mb-2">
                              {param.description}
                            </p>
                          )}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editedValues[param.cle] || param.valeur}
                              onChange={(e) => handleValueChange(param.cle, e.target.value)}
                              className="flex-1 px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                            />
                            <button
                              onClick={() => handleSave(param)}
                              disabled={saving || editedValues[param.cle] === param.valeur}
                              className="px-4 py-2 rounded-lg bg-teal-500 text-white hover:bg-teal-600 disabled:opacity-50"
                            >
                              <Save size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(param.cle)}
                              className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal d'ajout */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="theme-card p-6 max-w-lg w-full">
            <h3 className="text-xl font-bold theme-text mb-4">Ajouter un paramètre</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium theme-text mb-1">
                  Clé *
                </label>
                <input
                  type="text"
                  value={newParam.cle}
                  onChange={(e) => setNewParam({ ...newParam, cle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                  placeholder="ex: site_email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium theme-text mb-1">
                  Valeur *
                </label>
                <input
                  type="text"
                  value={newParam.valeur}
                  onChange={(e) => setNewParam({ ...newParam, valeur: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                  placeholder="ex: contact@joelyrics.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium theme-text mb-1">
                  Label
                </label>
                <input
                  type="text"
                  value={newParam.label}
                  onChange={(e) => setNewParam({ ...newParam, label: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                  placeholder="ex: Email de contact"
                />
              </div>
              <div>
                <label className="block text-sm font-medium theme-text mb-1">
                  Groupe
                </label>
                <select
                  value={newParam.groupe}
                  onChange={(e) => setNewParam({ ...newParam, groupe: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                >
                  {GROUPES_DEFAUT.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium theme-text mb-1">
                  Description
                </label>
                <textarea
                  value={newParam.description}
                  onChange={(e) => setNewParam({ ...newParam, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg theme-card border border-gray-300 dark:border-gray-600 theme-text"
                  rows={2}
                  placeholder="Description du paramètre"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 rounded-lg theme-card theme-hover"
              >
                Annuler
              </button>
              <button
                onClick={handleAddParameter}
                disabled={saving || !newParam.cle || !newParam.valeur}
                className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:from-teal-600 hover:to-cyan-600 disabled:opacity-50"
              >
                {saving ? 'Création...' : 'Créer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

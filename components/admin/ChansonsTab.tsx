'use client'

import { useState, useEffect, useCallback } from 'react'
import { FileText, Music2, Check, Plus, Pencil, Trash2, Search, Loader2, Video, Star } from 'lucide-react'
import { useToast } from '@/lib/toast'
import ChansonFormModal from '@/components/modals/ChansonFormModal'
import DeleteConfirmModal from '@/components/modals/DeleteConfirmModal'
import LyricsEditorDrawer from '@/components/admin/LyricsEditorDrawer'
import { apiErrorMessage, readJson } from '@/lib/api-client'
import { CHANT_DU_JOUR_KEY } from '@/lib/parametres-keys'

const PAGE_SIZE = 100

interface ChansonAdmin {
  id_chanson: number
  id_artiste: number
  id_album: number | null
  titre: string
  slug: string
  youtube_url: string | null
  image_url: string | null
  est_single: boolean
  avec_paroles: boolean
  artiste: { nom: string }
  album: { titre: string } | null
}

type LyricsFilter = 'all' | 'with' | 'without'

/** Charge tout le catalogue page par page (l'API plafonne à 100 éléments par requête) */
async function fetchAllChansons(): Promise<ChansonAdmin[]> {
  const all: ChansonAdmin[] = []
  for (let page = 1; ; page++) {
    const response = await fetch(`/api/chansons?limit=${PAGE_SIZE}&page=${page}&sort=titre`)
    if (!response.ok) throw new Error('Chargement impossible')
    const data = await response.json()
    const items: ChansonAdmin[] = data.data?.chansons ?? []
    all.push(...items)
    if (page >= (data.data?.pagination?.totalPages ?? 1) || items.length === 0) return all
  }
}

function TypeBadge({ isSingle }: { isSingle: boolean }) {
  return isSingle ? (
    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-accent/15 text-accent-ink">Single</span>
  ) : (
    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-accent/15 text-accent-ink">Album</span>
  )
}

function LyricsBadge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-success/15 text-success">
      <Check size={12} aria-hidden="true" /> Paroles
    </span>
  ) : (
    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-warning/15 text-warning">Sans paroles</span>
  )
}

export default function ChansonsTab() {
  const toast = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [lyricsFilter, setLyricsFilter] = useState<LyricsFilter>('all')
  const [chansons, setChansons] = useState<ChansonAdmin[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [showFormModal, setShowFormModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedChanson, setSelectedChanson] = useState<ChansonAdmin | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [editingLyricsId, setEditingLyricsId] = useState<number | null>(null)
  // Chant du jour choisi (slug) : paramètre « chant_du_jour », lu par l'accueil
  const [chantDuJour, setChantDuJour] = useState<string | null>(null)
  const [savingChantDuJour, setSavingChantDuJour] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/parametres/${CHANT_DU_JOUR_KEY}`, { signal: controller.signal })
      .then(async response => {
        // 404 : aucun choix (l'accueil tire un chant au sort chaque jour)
        if (!response.ok) return
        const body = await readJson(response)
        const valeur = (body as { data?: { valeur?: unknown } } | null)?.data?.valeur
        setChantDuJour(typeof valeur === 'string' && valeur ? valeur : null)
      })
      .catch(error => {
        if (!controller.signal.aborted) console.error('Lecture du chant du jour impossible:', error)
      })
    return () => controller.abort()
  }, [])

  const toggleChantDuJour = async (chanson: ChansonAdmin) => {
    const retirer = chantDuJour === chanson.slug
    setSavingChantDuJour(true)
    try {
      const response = retirer
        ? await fetch(`/api/parametres?cle=${CHANT_DU_JOUR_KEY}`, { method: 'DELETE' })
        : await fetch('/api/parametres', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cle: CHANT_DU_JOUR_KEY,
              valeur: chanson.slug,
              label: 'Chant du jour',
              groupe: 'accueil',
              description: "Slug de la chanson mise en avant sur l'accueil (sinon tirage quotidien)",
            }),
          })
      if (!response.ok) throw new Error(apiErrorMessage(await readJson(response)) || 'Enregistrement impossible')
      setChantDuJour(retirer ? null : chanson.slug)
      toast.success(retirer ? 'Chant du jour retiré : tirage automatique chaque jour' : `« ${chanson.titre} » est le chant du jour`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Enregistrement impossible')
    } finally {
      setSavingChantDuJour(false)
    }
  }

  const fetchChansons = useCallback(async () => {
    setLoadError(false)
    try {
      setChansons(await fetchAllChansons())
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchChansons()
  }, [fetchChansons])

  const openEdit = (chanson: ChansonAdmin | null) => {
    setSelectedChanson(chanson)
    setShowFormModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedChanson) return
    setDeleting(true)
    try {
      const response = await fetch(`/api/chansons/${selectedChanson.slug}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error(apiErrorMessage(await readJson(response)) || 'Erreur lors de la suppression')
      }
      toast.success('Chanson supprimée')
      setShowDeleteModal(false)
      setSelectedChanson(null)
      fetchChansons()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de la suppression')
    } finally {
      setDeleting(false)
    }
  }

  const term = searchQuery.trim().toLowerCase()
  const filtered = chansons.filter(c => {
    if (lyricsFilter === 'with' && !c.avec_paroles) return false
    if (lyricsFilter === 'without' && c.avec_paroles) return false
    return !term || c.titre.toLowerCase().includes(term) || c.artiste.nom.toLowerCase().includes(term)
  })
  const withoutLyrics = chansons.filter(c => !c.avec_paroles).length

  const actions = (chanson: ChansonAdmin) => (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => toggleChantDuJour(chanson)} disabled={savingChantDuJour}
              aria-pressed={chantDuJour === chanson.slug}
              title={chantDuJour === chanson.slug ? 'Chant du jour (cliquer pour retirer)' : 'Définir comme chant du jour'}
              className={`btn-ghost !min-h-[40px] !p-2 ${chantDuJour === chanson.slug ? '!text-accent-ink' : ''}`}
              aria-label={chantDuJour === chanson.slug ? `Retirer « ${chanson.titre} » du chant du jour` : `Définir « ${chanson.titre} » comme chant du jour`}>
        <Star size={16} fill={chantDuJour === chanson.slug ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => setEditingLyricsId(chanson.id_chanson)}
              className="btn-ghost !min-h-[40px] !px-3 !py-2 text-sm" aria-label={`Paroles de ${chanson.titre}`}>
        <FileText size={16} aria-hidden="true" /> <span className="hidden xl:inline">Paroles</span>
      </button>
      <button type="button" onClick={() => openEdit(chanson)}
              className="btn-ghost !min-h-[40px] !p-2" aria-label={`Modifier ${chanson.titre}`}>
        <Pencil size={16} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => { setSelectedChanson(chanson); setShowDeleteModal(true) }}
              className="btn-ghost !min-h-[40px] !p-2 !text-danger dark:!text-danger" aria-label={`Supprimer ${chanson.titre}`}>
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  )

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold theme-text">Chansons &amp; paroles</h1>
          {!loading && !loadError && (
            <p className="theme-text-muted text-sm mt-1">
              {chansons.length} chanson(s) · {withoutLyrics} sans paroles
            </p>
          )}
        </div>
        <button type="button" onClick={() => openEdit(null)} className="btn-primary">
          <Plus size={18} aria-hidden="true" /> Ajouter une chanson
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted" size={18} aria-hidden="true" />
          <label htmlFor="song-search" className="sr-only">Rechercher une chanson</label>
          <input id="song-search" type="search" placeholder="Titre ou artiste…" value={searchQuery}
                 onChange={e => setSearchQuery(e.target.value)} className="theme-input !pl-10" />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide" role="group" aria-label="Filtrer par paroles">
          {([['all', 'Toutes'], ['without', 'Sans paroles'], ['with', 'Avec paroles']] as const).map(([id, label]) => (
            <button key={id} type="button" className="chip" aria-pressed={lyricsFilter === id} onClick={() => setLyricsFilter(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12" role="status">
          <Loader2 className="animate-spin theme-text-accent" size={28} aria-hidden="true" />
          <span className="sr-only">Chargement…</span>
        </div>
      ) : loadError ? (
        <div role="alert" className="theme-card p-8 text-center">
          <p className="theme-text mb-4">Impossible de charger les chansons.</p>
          <button type="button" onClick={fetchChansons} className="btn-secondary">Réessayer</button>
        </div>
      ) : filtered.length === 0 ? (
        <p className="theme-card p-10 text-center theme-text-muted">Aucune chanson trouvée.</p>
      ) : (
        <>
          {/* Tableau (grand écran) */}
          <div className="theme-card overflow-x-auto hidden lg:block">
            <table className="w-full text-sm">
              <thead className="border-b theme-divider">
                <tr className="text-left theme-text-muted">
                  <th scope="col" className="px-4 py-3 font-medium">Titre</th>
                  <th scope="col" className="px-4 py-3 font-medium">Artiste</th>
                  <th scope="col" className="px-4 py-3 font-medium">Album</th>
                  <th scope="col" className="px-4 py-3 font-medium">Type</th>
                  <th scope="col" className="px-4 py-3 font-medium">Paroles</th>
                  <th scope="col" className="px-4 py-3 font-medium">Vidéo</th>
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y theme-divider">
                {filtered.map(chanson => (
                  <tr key={chanson.id_chanson} className="theme-hover">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-accent/10 text-accent-ink shrink-0">
                          <Music2 size={16} aria-hidden="true" />
                        </span>
                        <span className="font-medium theme-text">{chanson.titre}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 theme-text-muted">{chanson.artiste.nom}</td>
                    <td className="px-4 py-3 theme-text-muted">{chanson.album?.titre || '—'}</td>
                    <td className="px-4 py-3"><TypeBadge isSingle={chanson.est_single} /></td>
                    <td className="px-4 py-3"><LyricsBadge ok={chanson.avec_paroles} /></td>
                    <td className="px-4 py-3">
                      {chanson.youtube_url
                        ? <Check size={16} className="text-success" aria-label="Vidéo disponible" />
                        : <span className="theme-text-faint" aria-label="Pas de vidéo">—</span>}
                    </td>
                    <td className="px-4 py-3">{actions(chanson)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cartes (mobile / tablette) */}
          <ul className="lg:hidden space-y-3">
            {filtered.map(chanson => (
              <li key={chanson.id_chanson} className="theme-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium theme-text truncate">{chanson.titre}</p>
                    <p className="theme-text-muted text-sm truncate">
                      {chanson.artiste.nom}{chanson.album?.titre ? ` · ${chanson.album.titre}` : ''}
                    </p>
                  </div>
                  {actions(chanson)}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <TypeBadge isSingle={chanson.est_single} />
                  <LyricsBadge ok={chanson.avec_paroles} />
                  {chanson.youtube_url && (
                    <span className="inline-flex items-center gap-1 text-xs theme-text-muted">
                      <Video size={12} aria-hidden="true" /> Vidéo
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <ChansonFormModal
        isOpen={showFormModal}
        onClose={() => {
          setShowFormModal(false)
          setSelectedChanson(null)
        }}
        onSuccess={fetchChansons}
        chanson={selectedChanson}
      />

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedChanson(null)
        }}
        onConfirm={handleDeleteConfirm}
        itemType="chanson"
        itemName={selectedChanson?.titre || ''}
        loading={deleting}
        additionalWarning="Les paroles et commentaires associés seront également supprimés."
      />

      {editingLyricsId && (
        <LyricsEditorDrawer
          chansonId={editingLyricsId}
          onClose={() => {
            setEditingLyricsId(null)
            fetchChansons()
          }}
        />
      )}
    </div>
  )
}

'use client'
import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { X, FileText, Upload, Save, Trash2, Eye, Loader2, Clock } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { parseLyrics, formatLrcTime, type LyricLine } from '@/lib/lyrics-parser'
import LyricsSyncEditor from '@/components/admin/LyricsSyncEditor'

interface LyricsEditorDrawerProps {
  chansonId: number
  onClose: () => void
}

interface ChansonInfo {
  titre: string
  youtube_url: string | null
  artiste: { nom: string }
}

type Mode = 'edit' | 'upload' | 'preview'

const ACCEPTED_EXTENSIONS = '.docx,.pdf,.txt,.lrc,.srt'
const MAX_FILE_SIZE = 2 * 1024 * 1024 // aligné sur lib/lyrics-import.ts (SEC-16)

const TABS: { id: Mode; label: string; icon: typeof FileText }[] = [
  { id: 'edit', label: 'Éditeur', icon: FileText },
  { id: 'upload', label: 'Importer', icon: Upload },
  { id: 'preview', label: 'Aperçu', icon: Eye },
]

/** Reconstruit le texte éditable (LRC si synchronisé, sinon texte brut) */
function linesToEditableText(lines: LyricLine[]): string {
  return lines
    .map(line => (line.timestamp >= 0 ? `${line.time || formatLrcTime(line.timestamp)} ${line.text}` : line.text))
    .join('\n')
}

export default function LyricsEditorDrawer({ chansonId, onClose }: LyricsEditorDrawerProps) {
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [chanson, setChanson] = useState<ChansonInfo | null>(null)
  const [lyricsText, setLyricsText] = useState('')
  const [savedText, setSavedText] = useState('')
  const [mode, setMode] = useState<Mode>('edit')
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showSyncEditor, setShowSyncEditor] = useState(false)

  const isDirty = lyricsText !== savedText
  const previewLines = useMemo(() => parseLyrics(lyricsText).lines, [lyricsText])

  const fetchLyrics = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const res = await fetch(`/api/lyrics/${chansonId}`)
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Impossible de charger les paroles')
      setChanson(data.data.chanson)
      const text = linesToEditableText(data.data.lyrics.lines ?? [])
      setLyricsText(text)
      setSavedText(text)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Impossible de charger les paroles')
    } finally {
      setLoading(false)
    }
  }, [chansonId])

  useEffect(() => {
    fetchLyrics()
  }, [fetchLyrics])

  const requestClose = useCallback(() => {
    if (isDirty && !window.confirm('Des modifications ne sont pas enregistrées. Fermer quand même ?')) return
    onClose()
  }, [isDirty, onClose])

  // Échap ferme le panneau ; défilement de la page bloqué derrière
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showSyncEditor) requestClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [requestClose, showSyncEditor])

  /** Extrait le texte d'un fichier côté serveur, puis l'ouvre dans l'éditeur pour relecture */
  const importFile = async (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error('Le fichier ne doit pas dépasser 2 Mo')
      return
    }
    setImporting(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('chanson_id', String(chansonId))
      formData.append('mode', 'preview')

      const res = await fetch('/api/lyrics/upload', { method: 'POST', body: formData })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Import impossible')

      setLyricsText(data.data.text)
      setMode('edit')
      toast.success(`« ${file.name} » importé : relisez puis enregistrez`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import impossible')
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/lyrics/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chansonId, lyrics: lyricsText }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Erreur lors de l\'enregistrement')
      setSavedText(lyricsText)
      toast.success('Paroles enregistrées')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de l\'enregistrement')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Supprimer définitivement les paroles de cette chanson ?')) return
    setSaving(true)
    try {
      const res = await fetch(`/api/lyrics/${chansonId}`, { method: 'DELETE' })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Suppression impossible')
      setLyricsText('')
      setSavedText('')
      toast.success('Paroles supprimées')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Suppression impossible')
    } finally {
      setSaving(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) importFile(file)
  }

  return (
    <div className="fixed inset-0 z-modal flex" role="dialog" aria-modal="true" aria-labelledby="lyrics-drawer-title">
      <button
        type="button"
        aria-label="Fermer le panneau des paroles"
        className="hidden sm:block flex-1 bg-black/40 backdrop-blur-sm cursor-default"
        onClick={requestClose}
      />

      <div className="w-full sm:max-w-2xl theme-card !rounded-none sm:!rounded-l-2xl shadow-2xl flex flex-col animate-slide-in border-l theme-divider h-dvh">
        {/* En-tête */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b theme-divider pt-safe">
          <div className="min-w-0">
            <h2 id="lyrics-drawer-title" className="font-bold text-lg theme-text">Paroles</h2>
            <p className="text-sm theme-text-muted truncate">
              {chanson ? `${chanson.titre} — ${chanson.artiste.nom}` : `Chanson #${chansonId}`}
            </p>
          </div>
          <button type="button" onClick={requestClose} className="p-2 rounded-lg theme-hover" aria-label="Fermer">
            <X size={20} className="theme-text-muted" aria-hidden="true" />
          </button>
        </div>

        {/* Onglets */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Mode d'édition">
            {TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className="chip"
                data-active={mode === tab.id}
              >
                <tab.icon size={14} aria-hidden="true" />
                {tab.label}
              </button>
            ))}
          </div>

          {chanson?.youtube_url && (
            <button
              type="button"
              onClick={() => setShowSyncEditor(true)}
              disabled={!lyricsText.trim()}
              className="btn-secondary !min-h-[36px] !py-1.5 text-sm"
              title="Caler chaque ligne sur la vidéo"
            >
              <Clock size={14} aria-hidden="true" />
              Synchroniser
            </button>
          )}
        </div>

        {/* Corps */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 size={32} className="animate-spin theme-text-muted" aria-label="Chargement" />
            </div>
          ) : loadError ? (
            <div role="alert" className="text-center py-12">
              <p className="theme-text mb-4">{loadError}</p>
              <button type="button" onClick={fetchLyrics} className="btn-secondary">Réessayer</button>
            </div>
          ) : mode === 'edit' ? (
            <>
              <label htmlFor="lyrics-textarea" className="block text-xs theme-text-muted mb-3">
                Une ligne par vers, une ligne vide entre les strophes. Format synchronisé :{' '}
                <code className="theme-text-accent">[00:15.00] Texte</code>
              </label>
              <textarea
                id="lyrics-textarea"
                value={lyricsText}
                onChange={e => setLyricsText(e.target.value)}
                className="theme-input w-full resize-y font-mono text-sm min-h-[50dvh]"
                placeholder={'Première ligne…\nDeuxième ligne…\n\nNouvelle strophe…'}
              />
            </>
          ) : mode === 'upload' ? (
            <div className="space-y-4">
              <div
                role="button"
                tabIndex={0}
                aria-label="Choisir un fichier de paroles"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-colors
                  ${isDragging ? 'border-teal-500 bg-teal-500/5' : 'theme-divider hover:border-teal-500'}`}
              >
                {importing ? (
                  <Loader2 size={40} className="mx-auto mb-3 animate-spin theme-text-accent" aria-hidden="true" />
                ) : (
                  <Upload size={40} className="mx-auto mb-3 theme-text-muted" aria-hidden="true" />
                )}
                <p className="font-semibold theme-text mb-1">
                  {importing ? 'Extraction du texte…' : 'Glissez un fichier ici ou touchez pour choisir'}
                </p>
                <p className="text-sm theme-text-muted">Word (.docx), PDF, TXT ou LRC — 2 Mo max.</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_EXTENSIONS}
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0]
                    if (file) importFile(file)
                  }}
                />
              </div>
              <div className="theme-surface rounded-xl p-4 text-sm theme-text-muted">
                <p className="font-semibold theme-text mb-2">Formats acceptés</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li><strong>Word (.docx)</strong> — un paragraphe par vers, paragraphe vide entre strophes</li>
                  <li><strong>PDF</strong> — PDF contenant du texte (pas un document scanné)</li>
                  <li><strong>TXT</strong> — texte brut, UTF-8 de préférence</li>
                  <li><strong>LRC</strong> — paroles déjà synchronisées <code>[mm:ss.xx]</code></li>
                </ul>
                <p className="mt-2">Le texte extrait s&apos;ouvre dans l&apos;éditeur : rien n&apos;est enregistré avant votre validation.</p>
              </div>
            </div>
          ) : previewLines.length === 0 ? (
            <p className="text-center theme-text-muted py-12">Aucune parole à prévisualiser.</p>
          ) : (
            <div className="space-y-1.5">
              {previewLines.map((line, i) =>
                line.text === '' ? (
                  <div key={i} className="h-4" aria-hidden="true" />
                ) : (
                  <div key={i} className="flex gap-3 items-baseline">
                    {line.timestamp >= 0 && (
                      <span className="text-xs font-mono theme-text-accent w-16 shrink-0">{line.time}</span>
                    )}
                    <span className="theme-text">{line.text}</span>
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t theme-divider pb-safe">
          <button
            type="button"
            onClick={handleDelete}
            disabled={!savedText || saving}
            className="btn-ghost !text-red-600 dark:!text-red-400 text-sm"
          >
            <Trash2 size={14} aria-hidden="true" /> <span className="hidden sm:inline">Supprimer</span>
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={requestClose} className="btn-ghost text-sm">
              Fermer
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || importing || !lyricsText.trim() || !isDirty}
              className="btn-primary text-sm"
            >
              {saving ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Save size={14} aria-hidden="true" />}
              Enregistrer
            </button>
          </div>
        </div>
      </div>

      {showSyncEditor && chanson?.youtube_url && (
        <LyricsSyncEditor
          chansonId={chansonId}
          chansonTitre={chanson.titre}
          artisteNom={chanson.artiste.nom}
          youtubeUrl={chanson.youtube_url}
          initialLyrics={previewLines.map(line => ({ text: line.text, timestamp: line.timestamp }))}
          onClose={() => setShowSyncEditor(false)}
          onSave={() => {
            fetchLyrics()
            setShowSyncEditor(false)
          }}
        />
      )}
    </div>
  )
}

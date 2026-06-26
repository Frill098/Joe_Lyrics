'use client'
import { useState, useEffect } from 'react'
import { X, FileText, Upload, Save, Trash2, Eye, Loader2, Clock } from 'lucide-react'
import { useToast } from '@/lib/toast'
import { parseLyrics } from '@/lib/lyrics-parser'
import LyricsSyncEditor from '@/components/admin/LyricsSyncEditor'

interface LyricsEditorDrawerProps {
  chansonId: number
  onClose: () => void
}

export default function LyricsEditorDrawer({ chansonId, onClose }: LyricsEditorDrawerProps) {
  const toast = useToast()
  const [chanson, setChanson] = useState<any>(null)
  const [lyricsText, setLyricsText] = useState('')
  const [mode, setMode] = useState<'edit' | 'upload' | 'preview'>('edit')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showSyncEditor, setShowSyncEditor] = useState(false)

  useEffect(() => {
    fetchLyrics()
  }, [chansonId])

  const fetchLyrics = async () => {
    setLoading(true)
    const res = await fetch(`/api/lyrics/${chansonId}`)
    if (res.ok) {
      const data = await res.json()
      setChanson(data.data.chanson)
      // Convertir les lignes en texte LRC
      const lines = data.data.lyrics.lines || []
      // Reconstruire le LRC. `time` est déjà au format "[MM:SS]" ; si absent,
      // on le dérive du timestamp pour éviter d'afficher "[undefined]".
      const fmt = (l: any) => {
        if (l.time) return l.time.startsWith('[') ? l.time : `[${l.time}]`
        const t = Math.max(0, Math.floor(l.timestamp))
        return `[${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}]`
      }
      const lrc = lines.map((l: any) =>
        l.timestamp !== -1 ? `${fmt(l)} ${l.text}` : l.text
      ).join('\n')
      setLyricsText(lrc)
    }
    setLoading(false)
  }

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Vérifier si c'est un fichier DOCX
    const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                   file.name.endsWith('.docx')

    if (isDocx) {
      // Pour les DOCX, envoyer directement à l'API pour extraction
      setSaving(true)
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('chanson_id', chansonId.toString())

        const res = await fetch('/api/lyrics/upload', {
          method: 'POST',
          body: formData,
        })

        if (!res.ok) {
          const error = await res.json()
          throw new Error(error.error || 'Erreur lors de l\'extraction')
        }

        const data = await res.json()
        
        // Récupérer les paroles extraites et les afficher dans l'éditeur
        await fetchLyrics()
        setMode('preview')
        toast.success(`Fichier DOCX "${file.name}" extrait et sauvegardé avec succès`)
      } catch (error: any) {
        toast.error(error.message || 'Erreur lors de l\'extraction du fichier DOCX')
      } finally {
        setSaving(false)
      }
    } else {
      // Pour les fichiers texte, lire directement
      const text = await file.text()
      setLyricsText(text)
      setMode('edit')
      toast.success(`Fichier "${file.name}" chargé — vérifiez avant de sauvegarder`)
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
      if (!res.ok) throw new Error()
      toast.success('Paroles sauvegardées')
    } catch {
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Supprimer les paroles ?')) return
    const res = await fetch(`/api/lyrics/${chansonId}`, { method: 'DELETE' })
    if (res.ok) {
      setLyricsText('')
      toast.success('Paroles supprimées')
    }
  }

  return (
    // Drawer latéral depuis la droite
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panneau */}
      <div className="w-full max-w-2xl theme-card shadow-2xl flex flex-col
                      animate-slide-in border-l theme-divider">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4
                        border-b theme-divider sticky top-0 theme-card z-10">
          <div>
            <h2 className="font-bold text-lg theme-text">Paroles</h2>
            <p className="text-sm theme-text-muted truncate max-w-xs">
              {chanson?.titre || `Chanson #${chansonId}`}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg theme-hover">
            <X size={20} className="theme-text-muted" />
          </button>
        </div>

        {/* Onglets mode */}
        <div className="flex items-center justify-between px-4 pt-4">
          <div className="flex gap-1">
            {([
              { id: 'edit',    label: 'Éditeur',    icon: FileText },
              { id: 'upload',  label: 'Importer',   icon: Upload },
              { id: 'preview', label: 'Aperçu',     icon: Eye },
            ] as const).map(tab => (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition
                            ${mode === tab.id ? 'text-white' : 'theme-text-muted theme-hover'}`}
                style={mode === tab.id
                  ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }
                  : {}}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>
          
          {/* Bouton Synchroniser */}
          {chanson?.youtube_url && (
            <button
              onClick={() => setShowSyncEditor(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition text-white"
              style={{ background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }}
              title="Ouvrir l'éditeur de synchronisation"
            >
              <Clock size={14} />
              Synchroniser
            </button>
          )}
        </div>

        {/* Corps */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 size={32} className="animate-spin theme-text-muted" />
            </div>
          ) : mode === 'edit' ? (
            <>
              <p className="text-xs theme-text-muted mb-3">
                Format LRC : <code className="theme-text-accent">[00:15.00] Texte de la ligne</code>
                &nbsp;— ou texte brut ligne par ligne
              </p>
              <textarea
                value={lyricsText}
                onChange={e => setLyricsText(e.target.value)}
                className="theme-input w-full resize-none font-mono text-sm"
                style={{ minHeight: '480px' }}
                placeholder={`[00:00.00] Première ligne...\n[00:05.00] Deuxième ligne...\n\n[00:10.00] Après un silence...`}
              />
            </>
          ) : mode === 'upload' ? (
            <div className="space-y-4">
              <div className="border-2 border-dashed rounded-xl p-10 text-center theme-divider
                              hover:border-teal-500 transition-colors cursor-pointer"
                   onClick={() => document.getElementById('lyrics-file-input')?.click()}>
                <Upload size={40} className="mx-auto mb-3 theme-text-muted" />
                <p className="font-semibold theme-text mb-1">Glissez un fichier ici</p>
                <p className="text-sm theme-text-muted">LRC, TXT ou DOCX</p>
                <input
                  id="lyrics-file-input"
                  type="file"
                  accept=".lrc,.txt,.docx"
                  className="hidden"
                  onChange={handleUploadFile}
                />
              </div>
              <div className="theme-surface rounded-xl p-4 text-sm theme-text-muted">
                <p className="font-semibold theme-text mb-2">Formats acceptés :</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li><strong>.lrc</strong> — Avec timestamps synchronisés</li>
                  <li><strong>.txt</strong> — Texte brut (une ligne par strophe)</li>
                  <li><strong>.docx</strong> — Document Word (texte extrait automatiquement)</li>
                </ul>
              </div>
            </div>
          ) : (
            // Preview
            <div className="space-y-2">
              {(() => {
                try {
                  // Parser les paroles pour l'aperçu
                  const parsed = parseLyrics(lyricsText)
                  return parsed.lines.map((line, i) => (
                    <div key={i} className="flex gap-3 items-baseline">
                      {line.timestamp !== -1 ? (
                        <>
                          <span className="text-xs font-mono theme-text-accent w-16 flex-shrink-0">
                            {line.time}
                          </span>
                          <span className="theme-text">{line.text}</span>
                        </>
                      ) : (
                        <span className={`theme-text-muted ${line.text === '' ? 'h-3 block' : ''}`}>
                          {line.text || '\u00A0'}
                        </span>
                      )}
                    </div>
                  ))
                } catch (e) {
                  return (
                    <div className="text-center theme-text-muted py-8">
                      <p>Erreur lors du parsing des paroles</p>
                      <p className="text-xs mt-2">Vérifiez le format</p>
                    </div>
                  )
                }
              })()}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-6 py-4
                        border-t theme-divider sticky bottom-0 theme-card">
          <button
            onClick={handleDelete}
            disabled={!lyricsText || saving}
            className="flex items-center gap-2 px-4 py-2 border border-red-500/40
                       text-red-400 rounded-lg hover:bg-red-500/10 transition
                       text-sm font-medium disabled:opacity-40"
          >
            <Trash2 size={14} /> Supprimer
          </button>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 theme-hover rounded-lg theme-text-muted text-sm">
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !lyricsText.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-white
                         text-sm font-semibold disabled:opacity-50 transition"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Sauvegarder
            </button>
          </div>
        </div>
      </div>

      {/* Éditeur de synchronisation */}
      {showSyncEditor && chanson && (
        <LyricsSyncEditor
          chansonId={chansonId}
          chansonTitre={chanson.titre}
          artisteNom={chanson.artiste.nom}
          youtubeUrl={chanson.youtube_url}
          initialLyrics={(() => {
            try {
              const parsed = parseLyrics(lyricsText)
              return parsed.lines.map(line => ({
                text: line.text,
                timestamp: line.timestamp
              }))
            } catch {
              return []
            }
          })()}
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

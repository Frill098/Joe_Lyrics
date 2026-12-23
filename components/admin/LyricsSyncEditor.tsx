'use client'

import { useState, useEffect, useRef } from 'react'
import { useToast } from '@/lib/toast'
import { Play, Pause, Plus, Trash2, Save, RotateCcw, Clock, AlertCircle } from 'lucide-react'
import ReactPlayer from 'react-player/youtube'
import { apiErrorMessage } from '@/lib/api-client'
import { useMusicPlayer } from '@/components/providers/MusicPlayerProvider'
import {
  toEditable,
  fromEditable,
  updateLine,
  insertLineAfter,
  removeLine as removeLineFrom,
  type LyricLine,
  type EditableLine,
} from '@/lib/lyrics-editing'

interface LyricsSyncEditorProps {
  chansonId: number
  chansonTitre: string
  artisteNom: string
  youtubeUrl: string | null
  initialLyrics?: LyricLine[]
  onClose: () => void
  onSave?: () => void
}

export default function LyricsSyncEditor({
  chansonId,
  chansonTitre,
  artisteNom,
  youtubeUrl,
  initialLyrics = [],
  onClose,
  onSave
}: LyricsSyncEditorProps) {
  const toast = useToast()
  const playerRef = useRef<ReactPlayer>(null)
  
  // BUG-15 : copie éditable avec identifiants stables. Aucun objet n'est partagé avec
  // `initialLyrics`, les modifications ne peuvent donc pas remonter vers le parent.
  const [lyrics, setLyrics] = useState<EditableLine[]>(() => toEditable(initialLyrics))
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeLineIndex, setActiveLineIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [offsetSeconds, setOffsetSeconds] = useState(0)
  const { isPlaying: lecteurGlobalJoue, togglePlay: basculerLecteurGlobal } = useMusicPlayer()

  /**
   * BUG-16 : l'état du bouton suit les événements réels du lecteur YouTube. Avant, il
   * restait sur « Pause » si l'on arrêtait la vidéo depuis ses propres contrôles ou à la fin.
   * Quand l'éditeur démarre, la musique du site est mise en pause : sinon les deux jouent
   * en même temps et il devient impossible de caler les paroles à l'oreille.
   */
  const handlePlay = () => {
    setIsPlaying(true)
    if (lecteurGlobalJoue) basculerLecteurGlobal()
  }

  // Mettre à jour la ligne active en fonction du temps
  useEffect(() => {
    if (lyrics.length === 0) return

    // Trouver la ligne active (dernière ligne dont le timestamp est <= currentTime)
    let activeIndex = -1
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (lyrics[i].timestamp !== -1 && lyrics[i].timestamp <= currentTime) {
        activeIndex = i
        break
      }
    }
    setActiveLineIndex(activeIndex)
  }, [currentTime, lyrics])

  const handleProgress = (state: { playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds)
  }

  const handleDuration = (duration: number) => {
    setDuration(duration)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 100)
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }

  // BUG-15 : chaque modification produit une nouvelle liste ; les lignes sont visées par
  // leur identifiant, qui ne change pas quand on en insère ou en retire une autre.
  const addLine = (id: number) => {
    setLyrics(prev => insertLineAfter(prev, id))
  }

  const removeLine = (id: number) => {
    if (lyrics.length === 1) {
      toast.error('Vous devez avoir au moins une ligne')
      return
    }
    setLyrics(prev => removeLineFrom(prev, id))
  }

  const updateLineText = (id: number, text: string) => {
    setLyrics(prev => updateLine(prev, id, { text }))
  }

  const markTimestamp = (id: number) => {
    setLyrics(prev => updateLine(prev, id, { timestamp: currentTime }))
    toast.success(`Timestamp marqué : ${formatTime(currentTime)}`)
  }

  const clearTimestamp = (id: number) => {
    setLyrics(prev => updateLine(prev, id, { timestamp: -1 }))
  }

  const seekToLine = (timestamp: number) => {
    if (timestamp === -1) return
    playerRef.current?.seekTo(timestamp, 'seconds')
    setCurrentTime(timestamp)
  }

  const applyOffset = () => {
    if (offsetSeconds === 0) {
      toast.info('Aucun offset à appliquer')
      return
    }

    const newLyrics = lyrics.map(line => ({
      ...line,
      timestamp: line.timestamp !== -1 ? Math.max(0, line.timestamp + offsetSeconds) : -1
    }))
    setLyrics(newLyrics)
    toast.success(`Offset de ${offsetSeconds}s appliqué`)
    setOffsetSeconds(0)
  }

  const handleSave = async () => {
    // Vérifier que toutes les lignes ont du texte
    const emptyLines = lyrics.filter(line => !line.text.trim())
    if (emptyLines.length > 0) {
      toast.error('Toutes les lignes doivent contenir du texte')
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`/api/lyrics/${chansonId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lyrics: fromEditable(lyrics) })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la sauvegarde')
      }

      toast.success('Lyrics synchronisées sauvegardées avec succès')
      onSave?.()
      onClose()
    } catch (error: unknown) {
      console.error('Erreur sauvegarde lyrics:', error)
      toast.error(error instanceof Error && error.message ? error.message : 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const importFromText = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim())
    const newLyrics: LyricLine[] = lines.map(line => ({ text: line.trim(), timestamp: -1 }))
    setLyrics(toEditable(newLyrics))
    toast.success(`${newLyrics.length} lignes importées`)
  }

  const hasTimestamps = lyrics.some(line => line.timestamp !== -1)
  const allTimestamped = lyrics.every(line => line.timestamp !== -1)

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim bg-opacity-75 animate-fade-in overflow-y-auto">
      <div className="theme-card shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden animate-scale-in flex flex-col">
        {/* Header */}
        <div className="p-6 theme-divider border-b">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold theme-text">Éditeur de synchronisation</h2>
              <p className="text-sm theme-text-muted mt-1">
                {chansonTitre} - {artisteNom}
              </p>
            </div>
            <button
              onClick={onClose}
              className="theme-text-muted hover:text-[var(--text-primary)] transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-4 mt-4">
            <div className="flex items-center gap-2 text-sm">
              <Clock size={16} className="theme-text-accent" />
              <span className="theme-text">
                {lyrics.filter(l => l.timestamp !== -1).length} / {lyrics.length} lignes synchronisées
              </span>
            </div>
            {!allTimestamped && hasTimestamps && (
              <div className="flex items-center gap-2 text-sm text-warning">
                <AlertCircle size={16} />
                <span>Synchronisation incomplète</span>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
          {/* Lecteur YouTube */}
          <div className="lg:w-1/2 p-6 theme-divider border-b lg:border-b-0 lg:border-r">
            <h3 className="text-lg font-semibold theme-text mb-4">Lecteur</h3>
            
            {youtubeUrl ? (
              <div className="space-y-4">
                <div className="aspect-video rounded-lg overflow-hidden bg-scrim">
                  <ReactPlayer
                    ref={playerRef}
                    url={youtubeUrl}
                    playing={isPlaying}
                    onPlay={handlePlay}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    onProgress={handleProgress}
                    onDuration={handleDuration}
                    width="100%"
                    height="100%"
                    progressInterval={100}
                    config={{
                      playerVars: {
                        controls: 1,
                      },
                    }}
                  />
                </div>

                {/* Contrôles */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => (isPlaying ? setIsPlaying(false) : handlePlay())}
                      aria-label={isPlaying ? 'Mettre en pause' : 'Lire'}
                      className="bg-accent w-12 h-12 rounded-full flex items-center justify-center text-accent-contrast transition hover:scale-105"
                    >
                      {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                    </button>
                    <div className="flex-1">
                      <div className="text-sm theme-text-muted mb-1">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </div>
                      <div className="h-2 rounded-full theme-card overflow-hidden">
                        <div
                          className="h-full transition-all bg-accent"
                          style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Offset global */}
                  <div className="theme-card p-4 rounded-lg">
                    <label className="text-sm font-semibold theme-text mb-2 block">
                      Ajuster l'offset global (secondes)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={offsetSeconds}
                        onChange={(e) => setOffsetSeconds(parseFloat(e.target.value) || 0)}
                        step="0.1"
                        className="theme-input flex-1"
                        placeholder="0.0"
                      />
                      <button
                        onClick={applyOffset}
                        disabled={offsetSeconds === 0}
                        className="bg-accent px-4 py-2 text-accent-contrast rounded-lg transition-all disabled:opacity-50 font-semibold"
                      >
                        <RotateCcw size={16} />
                      </button>
                    </div>
                    <p className="text-xs theme-text-muted mt-2">
                      Ajoutez ou soustrayez du temps à tous les timestamps
                    </p>
                  </div>

                  {/* Import texte */}
                  <div className="theme-card p-4 rounded-lg">
                    <label className="text-sm font-semibold theme-text mb-2 block">
                      Importer depuis du texte
                    </label>
                    <textarea
                      placeholder="Collez vos paroles ici (une ligne par ligne)..."
                      className="theme-input min-h-[100px]"
                      onPaste={(e) => {
                        e.preventDefault()
                        const text = e.clipboardData.getData('text')
                        importFromText(text)
                      }}
                    />
                    <p className="text-xs theme-text-muted mt-2">
                      Collez vos paroles pour les importer rapidement
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 theme-card rounded-lg">
                <AlertCircle size={48} className="mx-auto mb-4 theme-text-muted" />
                <p className="theme-text mb-2">Aucune URL YouTube</p>
                <p className="text-sm theme-text-muted">
                  Ajoutez une URL YouTube à cette chanson pour utiliser l'éditeur
                </p>
              </div>
            )}
          </div>

          {/* Éditeur de lignes */}
          <div className="lg:w-1/2 p-6 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold theme-text">Paroles</h3>
              <button
                onClick={() => addLine(lyrics[lyrics.length - 1].id)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg theme-hover transition-colors text-sm font-semibold theme-text-accent"
              >
                <Plus size={16} />
                Ajouter une ligne
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {lyrics.map((line, index) => (
                <div
                  key={line.id}
                  className={`theme-card p-3 rounded-lg transition-all ${
                    activeLineIndex === index ? 'ring-2 ring-accent bg-accent bg-opacity-10' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-xs theme-text-faint mt-2 w-6">{index + 1}</span>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={line.text}
                        onChange={(e) => updateLineText(line.id, e.target.value)}
                        placeholder="Texte de la ligne..."
                        className="theme-input w-full"
                      />
                      <div className="flex items-center gap-2">
                        {line.timestamp === -1 ? (
                          <button
                            onClick={() => markTimestamp(line.id)}
                            disabled={!youtubeUrl}
                            className="bg-accent flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold text-accent-contrast transition-all disabled:opacity-50"
                          >
                            <Clock size={12} />
                            Marquer ({formatTime(currentTime)})
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => seekToLine(line.timestamp)}
                              className="flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold theme-card theme-hover transition-colors"
                            >
                              <Play size={12} />
                              {formatTime(line.timestamp)}
                            </button>
                            <button
                              onClick={() => clearTimestamp(line.id)}
                              className="p-1 rounded theme-hover transition-colors text-danger"
                              title="Effacer le timestamp"
                            >
                              <RotateCcw size={12} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => removeLine(line.id)}
                          className="ml-auto p-1 rounded theme-hover transition-colors text-danger"
                          title="Supprimer la ligne"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 theme-divider border-t">
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={saving}
              className="px-6 py-2 theme-card theme-hover rounded-lg transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={saving || lyrics.some(l => !l.text.trim())}
              className="bg-accent flex items-center gap-2 px-6 py-2 text-accent-contrast rounded-lg transition-all disabled:opacity-50 font-semibold"
            >
              <Save size={18} />
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

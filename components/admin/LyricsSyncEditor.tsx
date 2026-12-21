'use client'

import { useState, useEffect, useRef } from 'react'
import { useToast } from '@/lib/toast'
import { Play, Pause, Plus, Trash2, Save, RotateCcw, Clock, AlertCircle } from 'lucide-react'
import ReactPlayer from 'react-player/youtube'
import { apiErrorMessage } from '@/lib/api-client'

interface LyricLine {
  text: string
  timestamp: number // en secondes, -1 si pas de timestamp
}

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
  
  const [lyrics, setLyrics] = useState<LyricLine[]>(
    initialLyrics.length > 0 ? initialLyrics : [{ text: '', timestamp: -1 }]
  )
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeLineIndex, setActiveLineIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [offsetSeconds, setOffsetSeconds] = useState(0)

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

  const addLine = (index: number) => {
    const newLyrics = [...lyrics]
    newLyrics.splice(index + 1, 0, { text: '', timestamp: -1 })
    setLyrics(newLyrics)
  }

  const removeLine = (index: number) => {
    if (lyrics.length === 1) {
      toast.error('Vous devez avoir au moins une ligne')
      return
    }
    const newLyrics = lyrics.filter((_, i) => i !== index)
    setLyrics(newLyrics)
  }

  const updateLineText = (index: number, text: string) => {
    const newLyrics = [...lyrics]
    newLyrics[index].text = text
    setLyrics(newLyrics)
  }

  const markTimestamp = (index: number) => {
    const newLyrics = [...lyrics]
    newLyrics[index].timestamp = currentTime
    setLyrics(newLyrics)
    toast.success(`Timestamp marqué : ${formatTime(currentTime)}`)
  }

  const clearTimestamp = (index: number) => {
    const newLyrics = [...lyrics]
    newLyrics[index].timestamp = -1
    setLyrics(newLyrics)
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
        body: JSON.stringify({ lyrics })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(apiErrorMessage(data) || 'Erreur lors de la sauvegarde')
      }

      toast.success('Lyrics synchronisées sauvegardées avec succès')
      onSave?.()
      onClose()
    } catch (error: any) {
      console.error('Erreur sauvegarde lyrics:', error)
      toast.error(error.message || 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const importFromText = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim())
    const newLyrics = lines.map(line => ({ text: line.trim(), timestamp: -1 }))
    setLyrics(newLyrics.length > 0 ? newLyrics : [{ text: '', timestamp: -1 }])
    toast.success(`${newLyrics.length} lignes importées`)
  }

  const hasTimestamps = lyrics.some(line => line.timestamp !== -1)
  const allTimestamped = lyrics.every(line => line.timestamp !== -1)

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black bg-opacity-75 animate-fade-in overflow-y-auto">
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
              <div className="flex items-center gap-2 text-sm text-orange-500">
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
                <div className="aspect-video rounded-lg overflow-hidden bg-black">
                  <ReactPlayer
                    ref={playerRef}
                    url={youtubeUrl}
                    playing={isPlaying}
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
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white transition hover:scale-105"
                      style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
                    >
                      {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                    </button>
                    <div className="flex-1">
                      <div className="text-sm theme-text-muted mb-1">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </div>
                      <div className="h-2 rounded-full theme-card overflow-hidden">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
                            background: 'linear-gradient(90deg, #40E0D0, #0D9488)',
                          }}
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
                        className="px-4 py-2 text-white rounded-lg transition-all disabled:opacity-50 font-semibold"
                        style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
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
                onClick={() => addLine(lyrics.length - 1)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg theme-hover transition-colors text-sm font-semibold theme-text-accent"
              >
                <Plus size={16} />
                Ajouter une ligne
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {lyrics.map((line, index) => (
                <div
                  key={index}
                  className={`theme-card p-3 rounded-lg transition-all ${
                    activeLineIndex === index ? 'ring-2 ring-teal-500 bg-teal-500 bg-opacity-10' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-xs theme-text-faint mt-2 w-6">{index + 1}</span>
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={line.text}
                        onChange={(e) => updateLineText(index, e.target.value)}
                        placeholder="Texte de la ligne..."
                        className="theme-input w-full"
                      />
                      <div className="flex items-center gap-2">
                        {line.timestamp === -1 ? (
                          <button
                            onClick={() => markTimestamp(index)}
                            disabled={!youtubeUrl}
                            className="flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold text-white transition-all disabled:opacity-50"
                            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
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
                              onClick={() => clearTimestamp(index)}
                              className="p-1 rounded theme-hover transition-colors text-red-500"
                              title="Effacer le timestamp"
                            >
                              <RotateCcw size={12} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => removeLine(index)}
                          className="ml-auto p-1 rounded theme-hover transition-colors text-red-500"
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
              className="flex items-center gap-2 px-6 py-2 text-white rounded-lg transition-all disabled:opacity-50 font-semibold"
              style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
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

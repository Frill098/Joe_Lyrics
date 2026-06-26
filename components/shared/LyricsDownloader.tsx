'use client'

import { useState } from 'react'
import { Download, FileText, FileDown, File, Loader2, Music, Info } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface LyricsDownloaderProps {
  chansonId: number
  chansonTitre: string
  hasLyrics: boolean
}

export default function LyricsDownloader({
  chansonId,
  chansonTitre,
  hasLyrics
}: LyricsDownloaderProps) {
  const [downloading, setDownloading] = useState(false)

  const handleDownload = async (format: 'lrc' | 'txt' | 'pdf') => {
    setDownloading(true)

    try {
      const response = await fetch(
        `/api/lyrics/download/${chansonId}?format=${format}`
      )

      if (!response.ok) {
        // Essayer de lire le message d'erreur de l'API
        let errorMessage = 'Erreur lors du téléchargement'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch {
          // Si la réponse n'est pas JSON, utiliser le message par défaut
        }
        throw new Error(errorMessage)
      }

      // Créer un blob et télécharger
      const blob = await response.blob()
      
      // Vérifier que le blob n'est pas vide
      if (blob.size === 0) {
        throw new Error('Le fichier téléchargé est vide')
      }

      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${chansonTitre}-lyrics.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Erreur téléchargement:', error)
      const message = error instanceof Error ? error.message : 'Erreur lors du téléchargement des paroles'
      alert(message)
    } finally {
      setDownloading(false)
    }
  }

  if (!hasLyrics) {
    return (
      <div className="theme-card p-6 text-center">
        <Music size={32} className="mx-auto mb-3 theme-text-muted" />
        <p className="theme-text-muted">
          Aucune parole disponible pour cette chanson
        </p>
      </div>
    )
  }

  return (
    <div className="theme-card p-6">
      <div className="flex items-center gap-2 mb-6">
        <Download size={20} className="theme-text-accent" />
        <h3 className="text-lg font-bold theme-text">
          Télécharger les Paroles
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Format LRC */}
        <button
          onClick={() => handleDownload('lrc')}
          disabled={downloading}
          className="download-btn p-5 border-2 rounded-2xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95 theme-card theme-hover"
        >
          <div className="text-center">
            <FileText size={32} className="mx-auto mb-3 theme-text-accent" />
            <div className="font-semibold mb-1 theme-text">Karaoke LRC</div>
            <div className="text-xs theme-text-muted">
              Pour lecteurs karaoke
            </div>
          </div>
        </button>

        {/* Format TXT */}
        <button
          onClick={() => handleDownload('txt')}
          disabled={downloading}
          className="download-btn p-5 border-2 rounded-2xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95 theme-card theme-hover"
        >
          <div className="text-center">
            <FileDown size={32} className="mx-auto mb-3 text-blue-500" />
            <div className="font-semibold mb-1 theme-text">Texte simple</div>
            <div className="text-xs theme-text-muted">
              Format texte brut
            </div>
          </div>
        </button>

        {/* Format PDF */}
        <button
          onClick={() => handleDownload('pdf')}
          disabled={downloading}
          className="download-btn p-5 border-2 rounded-2xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95 theme-card theme-hover relative"
          title="Temporairement indisponible"
        >
          <div className="text-center">
            <File size={32} className="mx-auto mb-3 text-red-500 opacity-50" />
            <div className="font-semibold mb-1 theme-text opacity-50">Document PDF</div>
            <div className="text-xs theme-text-muted">
              Temporairement indisponible
            </div>
          </div>
          <div className="absolute top-2 right-2">
            <Info size={16} className="text-yellow-500" />
          </div>
        </button>
      </div>

      {downloading && (
        <div className="mt-4 text-center text-sm flex items-center justify-center gap-2 theme-text-muted">
          <Loader2 size={16} className="animate-spin theme-text-accent" />
          Téléchargement en cours...
        </div>
      )}

      {/* Informations */}
      <div className="mt-6 p-4 rounded-xl text-sm theme-card">
        <div className="flex items-start gap-2 mb-2">
          <Info size={16} className="mt-0.5 shrink-0 theme-text-accent" />
          <p className="font-semibold theme-text">À propos des formats:</p>
        </div>
        <ul className="space-y-1.5 ml-6 theme-text-muted">
          <li><strong className="theme-text">LRC:</strong> Compatible avec les lecteurs de musique supportant les paroles synchronisées</li>
          <li><strong className="theme-text">TXT:</strong> Fichier texte simple avec timestamps</li>
          <li><strong className="theme-text">PDF:</strong> Document imprimable avec mise en page professionnelle</li>
        </ul>
      </div>
    </div>
  )
}

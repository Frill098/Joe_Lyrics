'use client'

import { useState } from 'react'
import { Download, FileText, FileDown, FileJson, Loader2, Music, Info } from 'lucide-react'
import Button from '@/components/ui/Button'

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

  const handleDownload = async (format: 'lrc' | 'txt' | 'json') => {
    setDownloading(true)

    try {
      const response = await fetch(
        `/api/lyrics/download/${chansonId}?format=${format}`
      )

      if (!response.ok) {
        throw new Error('Erreur lors du téléchargement')
      }

      // Créer un blob et télécharger
      const blob = await response.blob()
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
      alert('Erreur lors du téléchargement des paroles')
    } finally {
      setDownloading(false)
    }
  }

  if (!hasLyrics) {
    return (
      <div className="glass-card p-6 text-center">
        <Music size={32} className="mx-auto mb-3" style={{ color: '#708090' }} />
        <p style={{ color: '#708090' }}>
          Aucune parole disponible pour cette chanson
        </p>
      </div>
    )
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2 mb-6">
        <Download size={20} style={{ color: '#40E0D0' }} />
        <h3 className="text-lg font-bold" style={{ fontFamily: 'Montserrat', color: '#000080' }}>
          Télécharger les Paroles
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Format LRC */}
        <button
          onClick={() => handleDownload('lrc')}
          disabled={downloading}
          className="download-btn p-5 border-2 rounded-2xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95"
          style={{ 
            borderColor: 'rgba(64,224,208,0.3)',
            background: 'rgba(64,224,208,0.04)'
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = '#40E0D0'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(64,224,208,0.08)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(64,224,208,0.3)'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(64,224,208,0.04)'
          }}
        >
          <div className="text-center">
            <FileText size={32} className="mx-auto mb-3" style={{ color: '#40E0D0' }} />
            <div className="font-semibold mb-1" style={{ color: '#000080' }}>Format LRC</div>
            <div className="text-xs" style={{ color: '#708090' }}>
              Pour lecteurs karaoke
            </div>
          </div>
        </button>

        {/* Format TXT */}
        <button
          onClick={() => handleDownload('txt')}
          disabled={downloading}
          className="download-btn p-5 border-2 rounded-2xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95"
          style={{ 
            borderColor: 'rgba(0,0,128,0.2)',
            background: 'rgba(0,0,128,0.03)'
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = '#000080'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(0,0,128,0.06)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,0,128,0.2)'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(0,0,128,0.03)'
          }}
        >
          <div className="text-center">
            <FileDown size={32} className="mx-auto mb-3" style={{ color: '#000080' }} />
            <div className="font-semibold mb-1" style={{ color: '#000080' }}>Format TXT</div>
            <div className="text-xs" style={{ color: '#708090' }}>
              Texte simple
            </div>
          </div>
        </button>

        {/* Format JSON */}
        <button
          onClick={() => handleDownload('json')}
          disabled={downloading}
          className="download-btn p-5 border-2 rounded-2xl transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-95"
          style={{ 
            borderColor: 'rgba(0,0,128,0.2)',
            background: 'rgba(0,0,128,0.03)'
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.borderColor = '#000080'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(0,0,128,0.06)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,0,128,0.2)'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(0,0,128,0.03)'
          }}
        >
          <div className="text-center">
            <FileJson size={32} className="mx-auto mb-3" style={{ color: '#000080' }} />
            <div className="font-semibold mb-1" style={{ color: '#000080' }}>Format JSON</div>
            <div className="text-xs" style={{ color: '#708090' }}>
              Pour développeurs
            </div>
          </div>
        </button>
      </div>

      {downloading && (
        <div className="mt-4 text-center text-sm flex items-center justify-center gap-2" style={{ color: '#708090' }}>
          <Loader2 size={16} className="animate-spin" style={{ color: '#40E0D0' }} />
          Téléchargement en cours...
        </div>
      )}

      {/* Informations */}
      <div className="mt-6 p-4 rounded-xl text-sm" style={{ background: 'rgba(64,224,208,0.08)' }}>
        <div className="flex items-start gap-2 mb-2">
          <Info size={16} className="mt-0.5 shrink-0" style={{ color: '#40E0D0' }} />
          <p className="font-semibold" style={{ color: '#000080' }}>À propos des formats:</p>
        </div>
        <ul className="space-y-1.5 ml-6" style={{ color: '#708090' }}>
          <li><strong style={{ color: '#000080' }}>LRC:</strong> Compatible avec les lecteurs de musique supportant les paroles synchronisées</li>
          <li><strong style={{ color: '#000080' }}>TXT:</strong> Fichier texte simple avec timestamps</li>
          <li><strong style={{ color: '#000080' }}>JSON:</strong> Format structuré pour intégration dans des applications</li>
        </ul>
      </div>
    </div>
  )
}

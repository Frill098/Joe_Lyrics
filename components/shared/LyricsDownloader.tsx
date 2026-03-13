'use client'

import { useState } from 'react'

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
      <div className="lyrics-downloader p-4 bg-gray-100 rounded-lg text-center">
        <p className="text-gray-600">
          Aucune parole disponible pour cette chanson
        </p>
      </div>
    )
  }

  return (
    <div className="lyrics-downloader bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-bold mb-4">📥 Télécharger les Paroles</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Format LRC */}
        <button
          onClick={() => handleDownload('lrc')}
          disabled={downloading}
          className="download-btn p-4 border-2 border-blue-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50"
        >
          <div className="text-center">
            <div className="text-2xl mb-2">🎵</div>
            <div className="font-medium">Format LRC</div>
            <div className="text-xs text-gray-600 mt-1">
              Pour lecteurs karaoke
            </div>
          </div>
        </button>

        {/* Format TXT */}
        <button
          onClick={() => handleDownload('txt')}
          disabled={downloading}
          className="download-btn p-4 border-2 border-green-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all disabled:opacity-50"
        >
          <div className="text-center">
            <div className="text-2xl mb-2">📄</div>
            <div className="font-medium">Format TXT</div>
            <div className="text-xs text-gray-600 mt-1">
              Texte simple
            </div>
          </div>
        </button>

        {/* Format JSON */}
        <button
          onClick={() => handleDownload('json')}
          disabled={downloading}
          className="download-btn p-4 border-2 border-purple-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all disabled:opacity-50"
        >
          <div className="text-center">
            <div className="text-2xl mb-2">💾</div>
            <div className="font-medium">Format JSON</div>
            <div className="text-xs text-gray-600 mt-1">
              Pour développeurs
            </div>
          </div>
        </button>
      </div>

      {downloading && (
        <div className="mt-4 text-center text-sm text-gray-600">
          Téléchargement en cours...
        </div>
      )}

      {/* Informations */}
      <div className="mt-6 p-3 bg-blue-50 rounded text-sm">
        <p className="font-medium mb-1">ℹ️ À propos des formats:</p>
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          <li><strong>LRC:</strong> Compatible avec les lecteurs de musique supportant les paroles synchronisées</li>
          <li><strong>TXT:</strong> Fichier texte simple avec timestamps</li>
          <li><strong>JSON:</strong> Format structuré pour intégration dans des applications</li>
        </ul>
      </div>
    </div>
  )
}

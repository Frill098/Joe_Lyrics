'use client'

import { useState } from 'react'
import { Loader2, CheckCircle2, FileText } from 'lucide-react'
import { uploadLyricsFile } from '@/lib/supabase-storage'

interface LyricsUploaderProps {
  chansonId: number
  chansonSlug: string
  onUploadSuccess?: () => void
}

export default function LyricsUploader({
  chansonId,
  chansonSlug,
  onUploadSuccess
}: LyricsUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [preview, setPreview] = useState<any>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Vérifier le type de fichier
      const validTypes = ['application/pdf', 'text/plain', 'text/txt']
      if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.txt')) {
        setError('Format de fichier non supporté. Utilisez PDF ou TXT.')
        return
      }

      // Vérifier la taille (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('Le fichier est trop volumineux (max 5MB).')
        return
      }

      setFile(selectedFile)
      setError(null)
      setSuccess(false)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError(null)
    setSuccess(false)

    try {
      // 1. Upload vers Supabase Storage
      const uploadResult = await uploadLyricsFile(file, chansonSlug)

      if (!uploadResult) {
        throw new Error('Échec de l\'upload vers Supabase')
      }

      // 2. Parser et sauvegarder dans la DB
      const formData = new FormData()
      formData.append('file', file)
      formData.append('chanson_id', chansonId.toString())
      formData.append('file_url', uploadResult.url)
      formData.append('file_path', uploadResult.path)

      const response = await fetch('/api/lyrics/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erreur lors du traitement')
      }

      const data = await response.json()
      setSuccess(true)
      setPreview(data.parsed)
      setFile(null)

      if (onUploadSuccess) {
        onUploadSuccess()
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'upload')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="lyrics-uploader bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">Upload Paroles Synchronisées</h3>

      {/* Zone de sélection de fichier */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Fichier de paroles (PDF ou TXT avec timestamps)
        </label>
        <input
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-lg file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
        <p className="text-xs text-gray-500 mt-1">
          Formats supportés: LRC ([MM:SS] texte), SRT, ou texte simple avec timestamps
        </p>
      </div>

      {/* Fichier sélectionné */}
      {file && (
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <p className="text-sm">
            <span className="font-medium">Fichier:</span> {file.name}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Taille:</span>{' '}
            {(file.size / 1024).toFixed(2)} KB
          </p>
        </div>
      )}

      {/* Bouton d'upload */}
      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className={`
          w-full py-2 px-4 rounded-lg font-medium
          ${
            !file || uploading
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }
        `}
      >
        {uploading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 size={16} className="animate-spin" /> Traitement en cours...
          </span>
        ) : 'Upload et Parser'}
      </button>

      {/* Messages */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {success && preview && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
          <p className="flex items-center gap-2 text-green-700 font-medium mb-2"><CheckCircle2 size={16} /> Upload réussi !</p>
          <div className="text-sm text-gray-700">
            <p>Format détecté: <span className="font-medium">{preview.format.toUpperCase()}</span></p>
            <p>Nombre de lignes: <span className="font-medium">{preview.linesCount}</span></p>
            {preview.preview && preview.preview.length > 0 && (
              <div className="mt-2">
                <p className="font-medium">Aperçu:</p>
                <div className="bg-white p-2 rounded mt-1 text-xs">
                  {preview.preview.map((line: any, i: number) => (
                    <div key={i}>
                      {line.time} {line.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 rounded text-sm">
        <p className="flex items-center gap-1 font-medium mb-2"><FileText size={14} /> Formats acceptés :</p>
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          <li>LRC: [00:12] Texte de la ligne</li>
          <li>SRT: Format sous-titres standard</li>
          <li>TXT: 00:12 Texte de la ligne</li>
        </ul>
      </div>
    </div>
  )
}

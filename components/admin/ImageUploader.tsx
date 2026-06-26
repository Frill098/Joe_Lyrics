'use client'

import { useState } from 'react'
import { uploadAlbumCover, uploadArtistePhoto, uploadEventAffiche, uploadChansonImage, uploadArticleImage, validateFile, formatFileSize } from '@/lib/supabase-storage'
import { Upload, Link2, X, Loader2, CheckCircle2 } from 'lucide-react'

interface ImageUploaderProps {
  type: 'album' | 'artiste' | 'event' | 'chanson' | 'article'
  slug: string
  currentImageUrl?: string
  onUploadSuccess?: (url: string, path: string) => void
}

export default function ImageUploader({
  type,
  slug,
  currentImageUrl,
  onUploadSuccess
}: ImageUploaderProps) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const labels = {
    album: 'Couverture d\'album',
    artiste: 'Photo d\'artiste',
    event: 'Affiche d\'événement',
    chanson: 'Image de chanson',
    article: 'Image d\'article'
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    // Validation
    const validation = validateFile(selectedFile, 'image')
    if (!validation.valid) {
      setError(validation.error || 'Fichier invalide')
      return
    }

    setFile(selectedFile)
    setError(null)
    setSuccess(false)

    // Prévisualisation
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(selectedFile)
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError(null)
    setSuccess(false)

    try {
      let result = null

      switch (type) {
        case 'album':
          result = await uploadAlbumCover(file, slug)
          break
        case 'artiste':
          result = await uploadArtistePhoto(file, slug)
          break
        case 'event':
          result = await uploadEventAffiche(file, slug)
          break
        case 'chanson':
          result = await uploadChansonImage(file, slug)
          break
        case 'article':
          result = await uploadArticleImage(file, slug)
          break
      }

      if (!result) {
        throw new Error('Échec de l\'upload')
      }

      setSuccess(true)
      setFile(null)

      if (onUploadSuccess) {
        onUploadSuccess(result.url, result.path)
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'upload')
    } finally {
      setUploading(false)
    }
  }

  const handleUseUrl = () => {
    if (!urlInput) return
    
    setPreview(urlInput)
    setSuccess(true)
    
    if (onUploadSuccess) {
      onUploadSuccess(urlInput, urlInput)
    }
  }

  const handleRemove = () => {
    setFile(null)
    setUrlInput('')
    setPreview(currentImageUrl || null)
    setError(null)
    setSuccess(false)
  }

  return (
    <div className="image-uploader theme-card p-6">
      <h3 className="text-xl font-bold mb-4 theme-text">
        {labels[type]}
      </h3>

      {/* Toggle Mode */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode('upload')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition ${
            mode === 'upload'
              ? 'text-white'
              : 'theme-text-muted theme-hover'
          }`}
          style={mode === 'upload' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
        >
          <Upload size={14} className="inline mr-1" /> Fichier
        </button>
        <button
          onClick={() => setMode('url')}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition ${
            mode === 'url'
              ? 'text-white'
              : 'theme-text-muted theme-hover'
          }`}
          style={mode === 'url' ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
        >
          <Link2 size={14} className="inline mr-1" /> URL externe
        </button>
      </div>

      {/* Prévisualisation */}
      {preview && (
        <div className="mb-4 relative">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-w-md h-64 object-cover rounded-lg"
          />
          <button
            onClick={handleRemove}
            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Mode Upload */}
      {mode === 'upload' && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 theme-text">
              Sélectionner une image (JPG, PNG, WebP)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/jpg"
              onChange={handleFileChange}
              className="block w-full text-sm theme-text
                file:mr-4 file:py-2 file:px-4
                file:rounded-lg file:border-0
                file:text-sm file:font-semibold
                file:text-white
                hover:file:opacity-90"
            />
            <p className="text-xs theme-text-muted mt-1">
              Taille max: 2MB • Formats: JPG, PNG, WebP
            </p>
          </div>

          {file && (
            <div className="mb-4 p-3 theme-card rounded">
              <p className="text-sm theme-text">
                <span className="font-medium">Fichier:</span> {file.name}
              </p>
              <p className="text-sm theme-text-muted">
                <span className="font-medium">Taille:</span> {formatFileSize(file.size)}
              </p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`
              w-full py-2 px-4 rounded-lg font-medium text-white
              ${!file || uploading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}
            `}
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin" /> Upload en cours...
              </span>
            ) : 'Upload'}
          </button>
        </>
      )}

      {/* Mode URL */}
      {mode === 'url' && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2 theme-text">
              URL de l'image
            </label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://exemple.com/image.jpg"
              className="theme-input w-full"
            />
          </div>

          {urlInput && !preview && (
            <div className="mb-4">
              <img
                src={urlInput}
                alt="Aperçu"
                className="w-full max-w-xs h-48 object-cover rounded-xl"
                onError={() => setError('URL d\'image invalide')}
              />
            </div>
          )}

          <button
            onClick={handleUseUrl}
            disabled={!urlInput}
            className={`
              w-full py-2 px-4 rounded-lg font-medium text-white
              ${!urlInput ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}
            `}
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            Utiliser cette URL
          </button>
        </>
      )}

      {/* Messages */}
      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded text-green-500 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} /> Image configurée avec succès !
        </div>
      )}
    </div>
  )
}

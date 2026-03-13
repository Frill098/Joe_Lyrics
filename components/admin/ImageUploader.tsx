'use client'

import { useState } from 'react'
import { uploadAlbumCover, uploadArtistePhoto, uploadEventAffiche, validateFile, formatFileSize } from '@/lib/supabase-storage'

interface ImageUploaderProps {
  type: 'album' | 'artiste' | 'event'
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
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const labels = {
    album: 'Couverture d\'album',
    artiste: 'Photo d\'artiste',
    event: 'Affiche d\'événement'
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

  const handleRemove = () => {
    setFile(null)
    setPreview(currentImageUrl || null)
    setError(null)
    setSuccess(false)
  }

  return (
    <div className="image-uploader bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold mb-4">
        {labels[type]}
      </h3>

      {/* Prévisualisation */}
      {preview && (
        <div className="mb-4">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-w-md h-64 object-cover rounded-lg"
          />
        </div>
      )}

      {/* Zone de sélection */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Sélectionner une image (JPG, PNG, WebP)
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/jpg"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-lg file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
        <p className="text-xs text-gray-500 mt-1">
          Taille max: 2MB • Formats: JPG, PNG, WebP
        </p>
      </div>

      {/* Informations fichier */}
      {file && (
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <p className="text-sm">
            <span className="font-medium">Fichier:</span> {file.name}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Taille:</span> {formatFileSize(file.size)}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Type:</span> {file.type}
          </p>
        </div>
      )}

      {/* Boutons */}
      <div className="flex gap-2">
        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className={`
            flex-1 py-2 px-4 rounded-lg font-medium
            ${
              !file || uploading
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }
          `}
        >
          {uploading ? 'Upload en cours...' : 'Upload'}
        </button>

        {file && (
          <button
            onClick={handleRemove}
            disabled={uploading}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Annuler
          </button>
        )}
      </div>

      {/* Messages */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
          ✓ Image uploadée avec succès !
        </div>
      )}

      {/* Conseils */}
      <div className="mt-6 p-4 bg-blue-50 rounded text-sm">
        <p className="font-medium mb-2">💡 Conseils:</p>
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          <li>Utilisez des images de haute qualité</li>
          <li>Format carré recommandé (1:1)</li>
          <li>Résolution minimale: 500x500px</li>
          <li>Compressez vos images avant upload</li>
        </ul>
      </div>
    </div>
  )
}

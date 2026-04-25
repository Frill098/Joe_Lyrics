'use client'

import { useState, useRef } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { uploadAlbumCover, uploadArtistePhoto, uploadEventAffiche, uploadChansonImage, uploadArticleImage, uploadAvatar, validateFile } from '@/lib/supabase-storage'

interface ImageUploadButtonProps {
  type: 'album' | 'artiste' | 'event' | 'chanson' | 'article' | 'avatar'
  slug: string
  userId?: number // Pour les avatars
  onUploadSuccess: (url: string) => void
  onUploadError?: (error: string) => void
}

export default function ImageUploadButton({
  type,
  slug,
  userId,
  onUploadSuccess,
  onUploadError
}: ImageUploadButtonProps) {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validation
    const validation = validateFile(file, 'image')
    if (!validation.valid) {
      if (onUploadError) {
        onUploadError(validation.error || 'Fichier invalide')
      }
      return
    }

    setUploading(true)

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
        case 'avatar':
          if (!userId) throw new Error('User ID requis pour les avatars')
          result = await uploadAvatar(file, userId)
          break
      }

      if (!result) {
        throw new Error('Échec de l\'upload')
      }

      onUploadSuccess(result.url)
    } catch (err: any) {
      if (onUploadError) {
        onUploadError(err.message || 'Erreur lors de l\'upload')
      }
    } finally {
      setUploading(false)
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        className="p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed theme-card theme-hover"
        title="Uploader une image depuis votre ordinateur"
      >
        {uploading ? (
          <Loader2 className="w-5 h-5 animate-spin theme-text-muted" />
        ) : (
          <Upload className="w-5 h-5 theme-text-accent" />
        )}
      </button>
    </>
  )
}

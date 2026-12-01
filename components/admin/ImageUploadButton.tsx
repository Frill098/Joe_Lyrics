'use client'

import { useState, useRef } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { uploadImage, validateImageFile } from '@/lib/upload-client'
import type { UploadKind } from '@/lib/upload-config'

interface ImageUploadButtonProps {
  type: UploadKind
  slug: string
  onUploadSuccess: (url: string) => void
  onUploadError?: (error: string) => void
}

export default function ImageUploadButton({
  type,
  slug,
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

    const invalid = validateImageFile(file)
    if (invalid) {
      onUploadError?.(invalid)
      return
    }

    setUploading(true)

    try {
      const result = await uploadImage(type, file, slug)
      onUploadSuccess(result.url)
    } catch (err) {
      onUploadError?.(err instanceof Error ? err.message : 'Erreur lors de l\'upload')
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
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        aria-label="Envoyer une image depuis votre ordinateur"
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

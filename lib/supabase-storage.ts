// Configuration Supabase Storage pour les fichiers lyrics
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

// Buckets Supabase
export const BUCKETS = {
  LYRICS: 'lyrics',
  COVERS: 'covers',
  PHOTOS: 'photos',
  AFFICHES: 'affiches'
}

// Types de fichiers acceptés
export const ACCEPTED_LYRICS_TYPES = [
  'application/pdf',
  'text/plain',
  'text/txt'
]

export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

// Upload un fichier lyrics
export async function uploadLyricsFile(
  file: File,
  chansonSlug: string
): Promise<{ url: string; path: string } | null> {
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `${chansonSlug}-${Date.now()}.${fileExt}`
    const filePath = `${chansonSlug}/${fileName}`

    const { data, error } = await supabase.storage
      .from(BUCKETS.LYRICS)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    const { data: urlData } = supabase.storage
      .from(BUCKETS.LYRICS)
      .getPublicUrl(filePath)

    return {
      url: urlData.publicUrl,
      path: filePath
    }
  } catch (error) {
    console.error('Erreur upload lyrics:', error)
    return null
  }
}

// Supprimer un fichier lyrics
export async function deleteLyricsFile(filePath: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(BUCKETS.LYRICS)
      .remove([filePath])

    if (error) throw error
    return true
  } catch (error) {
    console.error('Erreur suppression lyrics:', error)
    return false
  }
}

// Obtenir l'URL de téléchargement
export function getLyricsDownloadUrl(filePath: string): string {
  const { data } = supabase.storage
    .from(BUCKETS.LYRICS)
    .getPublicUrl(filePath)

  return data.publicUrl
}

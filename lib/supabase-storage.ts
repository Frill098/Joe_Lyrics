// Configuration Supabase Storage pour les fichiers lyrics, images, etc.
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

// Buckets Supabase
export const BUCKETS = {
  LYRICS: 'lyrics',
  COVERS: 'covers',        // albums
  PHOTOS: 'photos',        // artistes
  AFFICHES: 'affiches',    // événements
  CHANSONS: 'chanson-images',  // images de chansons
  ARTICLES: 'article-images',  // images d'articles
  AVATARS: 'avatars',          // photos de profil utilisateurs
} as const

// Types de fichiers acceptés
export const ACCEPTED_TYPES = {
  LYRICS: ['application/pdf', 'text/plain', 'text/txt'],
  IMAGES: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
} as const

// Tailles maximales
export const MAX_FILE_SIZE = {
  LYRICS: 5 * 1024 * 1024,  // 5MB
  IMAGES: 2 * 1024 * 1024   // 2MB
} as const

// Interface pour les résultats d'upload
export interface UploadResult {
  url: string
  path: string
  size: number
  type: string
}

// ============================================================================
// FONCTIONS GÉNÉRIQUES
// ============================================================================

/**
 * Upload un fichier vers un bucket Supabase
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: File,
  options?: {
    cacheControl?: string
    upsert?: boolean
  }
): Promise<UploadResult | null> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: options?.cacheControl || '3600',
        upsert: options?.upsert || false
      })

    if (error) throw error

    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)

    return {
      url: urlData.publicUrl,
      path: path,
      size: file.size,
      type: file.type
    }
  } catch (error) {
    console.error(`Erreur upload vers ${bucket}:`, error)
    return null
  }
}

/**
 * Supprimer un ou plusieurs fichiers
 */
export async function deleteFile(
  bucket: string,
  paths: string | string[]
): Promise<boolean> {
  try {
    const pathsArray = Array.isArray(paths) ? paths : [paths]
    
    const { error } = await supabase.storage
      .from(bucket)
      .remove(pathsArray)

    if (error) throw error
    return true
  } catch (error) {
    console.error(`Erreur suppression dans ${bucket}:`, error)
    return false
  }
}

/**
 * Lister les fichiers d'un dossier
 */
export async function listFiles(
  bucket: string,
  folder: string = '',
  options?: {
    limit?: number
    sortBy?: { column: string; order: 'asc' | 'desc' }
  }
): Promise<any[]> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder, {
        limit: options?.limit || 100,
        sortBy: options?.sortBy || { column: 'created_at', order: 'desc' }
      })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error(`Erreur liste dans ${bucket}:`, error)
    return []
  }
}

/**
 * Obtenir l'URL publique d'un fichier
 */
export function getPublicUrl(bucket: string, path: string): string {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)

  return data.publicUrl
}

/**
 * Télécharger un fichier
 */
export async function downloadFile(
  bucket: string,
  path: string
): Promise<Blob | null> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(path)

    if (error) throw error
    return data
  } catch (error) {
    console.error(`Erreur téléchargement depuis ${bucket}:`, error)
    return null
  }
}

// ============================================================================
// FONCTIONS SPÉCIFIQUES LYRICS
// ============================================================================

/**
 * Upload un fichier lyrics
 */
export async function uploadLyricsFile(
  file: File,
  chansonSlug: string
): Promise<UploadResult | null> {
  try {
    // Validation
    const acceptedTypes = ACCEPTED_TYPES.LYRICS as readonly string[]
    if (!acceptedTypes.includes(file.type) && !file.name.endsWith('.txt')) {
      throw new Error('Type de fichier non accepté pour les lyrics')
    }

    if (file.size > MAX_FILE_SIZE.LYRICS) {
      throw new Error('Fichier trop volumineux (max 5MB)')
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${chansonSlug}-${Date.now()}.${fileExt}`
    const filePath = `${chansonSlug}/${fileName}`

    return await uploadFile(BUCKETS.LYRICS, filePath, file)
  } catch (error) {
    console.error('Erreur upload lyrics:', error)
    return null
  }
}

/**
 * Supprimer un fichier lyrics
 */
export async function deleteLyricsFile(filePath: string): Promise<boolean> {
  return await deleteFile(BUCKETS.LYRICS, filePath)
}

/**
 * Obtenir l'URL de téléchargement d'un fichier lyrics
 */
export function getLyricsDownloadUrl(filePath: string): string {
  return getPublicUrl(BUCKETS.LYRICS, filePath)
}

/**
 * Lister les fichiers lyrics d'une chanson
 */
export async function listLyricsFiles(chansonSlug: string): Promise<any[]> {
  return await listFiles(BUCKETS.LYRICS, chansonSlug)
}

// ============================================================================
// FONCTIONS SPÉCIFIQUES IMAGES
// ============================================================================

/**
 * Upload une image (cover, photo, affiche)
 */
export async function uploadImage(
  file: File,
  bucket: 'covers' | 'photos' | 'affiches',
  slug: string
): Promise<UploadResult | null> {
  try {
    // Validation
    const acceptedTypes = ACCEPTED_TYPES.IMAGES as readonly string[]
    if (!acceptedTypes.includes(file.type)) {
      throw new Error('Type d\'image non accepté')
    }

    if (file.size > MAX_FILE_SIZE.IMAGES) {
      throw new Error('Image trop volumineuse (max 2MB)')
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${slug}-${Date.now()}.${fileExt}`

    return await uploadFile(bucket, fileName, file)
  } catch (error) {
    console.error('Erreur upload image:', error)
    return null
  }
}

/**
 * Upload une couverture d'album
 */
export async function uploadAlbumCover(
  file: File,
  albumSlug: string
): Promise<UploadResult | null> {
  return await uploadImage(file, BUCKETS.COVERS, albumSlug)
}

/**
 * Upload une photo d'artiste
 */
export async function uploadArtistePhoto(
  file: File,
  artisteSlug: string
): Promise<UploadResult | null> {
  return await uploadImage(file, BUCKETS.PHOTOS, artisteSlug)
}

/**
 * Upload une affiche d'événement
 */
export async function uploadEventAffiche(
  file: File,
  eventSlug: string
): Promise<UploadResult | null> {
  return await uploadImage(file, BUCKETS.AFFICHES, eventSlug)
}

/**
 * Upload une image de chanson
 */
export async function uploadChansonImage(
  file: File,
  chansonSlug: string
): Promise<UploadResult | null> {
  return await uploadImage(file, BUCKETS.CHANSONS as any, chansonSlug)
}

/**
 * Upload une image d'article
 */
export async function uploadArticleImage(
  file: File,
  articleSlug: string
): Promise<UploadResult | null> {
  return await uploadImage(file, BUCKETS.ARTICLES as any, articleSlug)
}

/**
 * Upload un avatar utilisateur
 */
export async function uploadAvatar(
  file: File,
  userId: number
): Promise<UploadResult | null> {
  try {
    // Validation
    const acceptedTypes = ACCEPTED_TYPES.IMAGES as readonly string[]
    if (!acceptedTypes.includes(file.type)) {
      throw new Error('Type d\'image non accepté')
    }

    if (file.size > MAX_FILE_SIZE.IMAGES) {
      throw new Error('Image trop volumineuse (max 2MB)')
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `user-${userId}-${Date.now()}.${fileExt}`

    return await uploadFile(BUCKETS.AVATARS, fileName, file)
  } catch (error) {
    console.error('Erreur upload avatar:', error)
    return null
  }
}

// ============================================================================
// UTILITAIRES
// ============================================================================

/**
 * Valider un fichier avant upload
 */
export function validateFile(
  file: File,
  type: 'lyrics' | 'image'
): { valid: boolean; error?: string } {
  const acceptedTypes = (type === 'lyrics' 
    ? ACCEPTED_TYPES.LYRICS 
    : ACCEPTED_TYPES.IMAGES) as readonly string[]
  
  const maxSize = type === 'lyrics' 
    ? MAX_FILE_SIZE.LYRICS 
    : MAX_FILE_SIZE.IMAGES

  // Vérifier le type
  const isValidType = acceptedTypes.includes(file.type) || 
    (type === 'lyrics' && file.name.endsWith('.txt'))

  if (!isValidType) {
    return {
      valid: false,
      error: `Type de fichier non accepté. Types acceptés: ${acceptedTypes.join(', ')}`
    }
  }

  // Vérifier la taille
  if (file.size > maxSize) {
    const maxSizeMB = maxSize / (1024 * 1024)
    return {
      valid: false,
      error: `Fichier trop volumineux. Taille max: ${maxSizeMB}MB`
    }
  }

  return { valid: true }
}

/**
 * Formater la taille d'un fichier
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Vérifier si Supabase est configuré
 */
export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseKey && 
    supabaseUrl !== '' && supabaseKey !== '')
}

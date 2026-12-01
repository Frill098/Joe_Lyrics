// Configuration partagée client/serveur des uploads d'images (aucune dépendance serveur)

export const UPLOAD_KINDS = ['album', 'artiste', 'event', 'chanson', 'article', 'avatar'] as const
export type UploadKind = (typeof UPLOAD_KINDS)[number]

/** Bucket Supabase de chaque type d'image */
export const UPLOAD_BUCKETS: Record<UploadKind, string> = {
  album: 'covers',
  artiste: 'photos',
  event: 'affiches',
  chanson: 'chanson-images',
  article: 'article-images',
  avatar: 'avatars',
}

export const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const
export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME)[number]

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024 // 2 Mo

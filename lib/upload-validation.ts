import type { AllowedImageMime, UploadKind } from '@/lib/upload-config'

const MAX_SLUG_LENGTH = 60
const MAX_PATH_LENGTH = 200

const EXTENSIONS: Record<AllowedImageMime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  bytes.length >= offset + signature.length && signature.every((b, i) => bytes[offset + i] === b)

/**
 * Type réel de l'image d'après ses premiers octets (magic bytes).
 * Le type annoncé par le navigateur et l'extension du nom ne sont jamais utilisés.
 */
export function detectImageMime(bytes: Uint8Array): AllowedImageMime | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png'
  // WebP : « RIFF » + taille sur 4 octets + « WEBP »
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'
  return null
}

/** Slug sûr pour un nom de fichier : [a-z0-9-] uniquement */
export function sanitizeSlug(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, '')
  return slug || 'fichier'
}

/** Chemin de l'objet dans le bucket ; l'extension vient du type détecté. Avatars : dossier de l'utilisateur. */
export function buildObjectPath(kind: UploadKind, slug: string, userId: number, mime: AllowedImageMime, now: number): string {
  const ext = EXTENSIONS[mime]
  if (kind === 'avatar') return `${userId}/avatar-${now}.${ext}`
  return `${sanitizeSlug(slug)}-${now}.${ext}`
}

/** Refuse les chemins absolus, les traversées (..), les antislashs et les chemins démesurés */
export function isSafeObjectPath(path: string): boolean {
  if (!path || path.length > MAX_PATH_LENGTH || path.includes('\\') || path.startsWith('/')) return false
  return path.split('/').every(segment => segment !== '' && segment !== '..' && segment !== '.')
}

/** Vrai si le chemin est dans le dossier d'avatars de cet utilisateur */
export function isOwnAvatarPath(path: string, userId: number): boolean {
  return isSafeObjectPath(path) && path.startsWith(`${userId}/`)
}

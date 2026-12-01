import { apiErrorMessage, readJson } from '@/lib/api-client'
import { ALLOWED_IMAGE_MIME, MAX_IMAGE_SIZE, type UploadKind } from '@/lib/upload-config'

export interface UploadedImage {
  url: string
  path: string
}

/** Contrôle rapide avant envoi (confort) : le serveur revérifie le contenu réel du fichier */
export function validateImageFile(file: File): string | null {
  if (!(ALLOWED_IMAGE_MIME as readonly string[]).includes(file.type)) return 'Format non accepté (JPEG, PNG ou WebP)'
  if (file.size > MAX_IMAGE_SIZE) return 'Image trop volumineuse (max 2 Mo)'
  return null
}

/** Envoie une image via /api/uploads (le navigateur n'écrit jamais directement dans le stockage) */
export async function uploadImage(kind: UploadKind, file: File, slug = ''): Promise<UploadedImage> {
  const form = new FormData()
  form.set('kind', kind)
  form.set('slug', slug)
  form.set('file', file)

  const response = await fetch('/api/uploads', { method: 'POST', body: form })
  const body = (await readJson(response)) as { data?: UploadedImage } | null
  if (!response.ok || !body?.data) {
    throw new Error(apiErrorMessage(body) ?? 'Échec de l’envoi de l’image')
  }
  return body.data
}

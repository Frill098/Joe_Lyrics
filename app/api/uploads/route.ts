import { NextRequest } from 'next/server'
import { z } from 'zod'
import { requireAuth, requireAdmin } from '@/lib/auth-middleware'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { apiSuccess, apiError } from '@/lib/api-response'
import { UPLOAD_KINDS, UPLOAD_BUCKETS, MAX_IMAGE_SIZE } from '@/lib/upload-config'
import { detectImageMime, buildObjectPath, isSafeObjectPath, isOwnAvatarPath } from '@/lib/upload-validation'

const kindSchema = z.enum(UPLOAD_KINDS)
const deleteSchema = z.object({ kind: kindSchema, path: z.string().min(1).max(200) })

/** Tout type d'image est réservé à l'admin, sauf l'avatar (chacun gère le sien) */
async function authorizeAdminKind() {
  const admin = await requireAdmin()
  return admin.authorized ? null : apiError('Accès refusé - Admin requis', 403)
}

// POST /api/uploads — multipart : kind, slug, file
export async function POST(request: NextRequest) {
  const auth = await requireAuth()
  if (!auth.authenticated) return apiError('Non authentifié', 401)

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return apiError('Requête invalide', 400)
  }

  const kind = kindSchema.safeParse(form.get('kind'))
  if (!kind.success) return apiError('Type d’image invalide', 400)

  if (kind.data !== 'avatar') {
    const denied = await authorizeAdminKind()
    if (denied) return denied
  }

  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return apiError('Fichier manquant', 400)
  if (file.size > MAX_IMAGE_SIZE) return apiError('Image trop volumineuse (max 2 Mo)', 413)

  const bytes = new Uint8Array(await file.arrayBuffer())
  const mime = detectImageMime(bytes)
  if (!mime) return apiError('Format non accepté (JPEG, PNG ou WebP uniquement)', 400)

  const slug = typeof form.get('slug') === 'string' ? (form.get('slug') as string) : ''
  const path = buildObjectPath(kind.data, slug, auth.session.userId, mime, Date.now())
  const bucket = UPLOAD_BUCKETS[kind.data]

  try {
    const storage = getSupabaseAdmin().storage.from(bucket)
    const { error } = await storage.upload(path, bytes, { contentType: mime, upsert: false, cacheControl: '3600' })
    if (error) throw error
    return apiSuccess({ url: storage.getPublicUrl(path).data.publicUrl, path, bucket })
  } catch (error) {
    console.error('Erreur POST /api/uploads:', error)
    return apiError('Échec de l’envoi de l’image', 502)
  }
}

// DELETE /api/uploads — JSON : { kind, path }
export async function DELETE(request: NextRequest) {
  const auth = await requireAuth()
  if (!auth.authenticated) return apiError('Non authentifié', 401)

  const body = deleteSchema.safeParse(await request.json().catch(() => null))
  if (!body.success) return apiError('Requête invalide', 400)
  const { kind, path } = body.data

  if (!isSafeObjectPath(path)) return apiError('Chemin invalide', 400)

  if (kind === 'avatar') {
    if (!isOwnAvatarPath(path, auth.session.userId)) return apiError('Accès refusé', 403)
  } else {
    const denied = await authorizeAdminKind()
    if (denied) return denied
  }

  try {
    const { error } = await getSupabaseAdmin().storage.from(UPLOAD_BUCKETS[kind]).remove([path])
    if (error) throw error
    return apiSuccess(null, 'Fichier supprimé')
  } catch (error) {
    console.error('Erreur DELETE /api/uploads:', error)
    return apiError('Échec de la suppression', 502)
  }
}

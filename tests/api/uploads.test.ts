import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const requireAuth = vi.fn()
const requireAdmin = vi.fn()
const upload = vi.fn()
const remove = vi.fn()

vi.mock('@/lib/auth-middleware', () => ({ requireAuth: () => requireAuth(), requireAdmin: () => requireAdmin() }))
vi.mock('@/lib/supabase-admin', () => ({
  getSupabaseAdmin: () => ({
    storage: {
      from: () => ({
        upload,
        remove,
        getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn.test/${p}` } }),
      }),
    },
  }),
}))

import { POST, DELETE } from '@/app/api/uploads/route'

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
const session = (userId: number) => ({ userId, user: { id: String(userId), role: 'user' } })

function postRequest(fields: Record<string, string>, file?: File) {
  const form = new FormData()
  for (const [k, v] of Object.entries(fields)) form.set(k, v)
  if (file) form.set('file', file)
  return new NextRequest('http://localhost/api/uploads', { method: 'POST', body: form })
}
const png = (name = 'a.png') => new File([PNG], name, { type: 'image/png' })

const anonymous = { authenticated: false, session: null, error: 'Non authentifié' }
const notAdmin = { authorized: false, session: null, error: 'Accès refusé - Admin requis' }
const asAdmin = () => {
  requireAuth.mockResolvedValue({ authenticated: true, session: session(1) })
  requireAdmin.mockResolvedValue({ authorized: true, session: session(1), error: null })
}

beforeEach(() => {
  vi.clearAllMocks()
  upload.mockResolvedValue({ error: null })
  remove.mockResolvedValue({ error: null })
  requireAuth.mockResolvedValue(anonymous)
  requireAdmin.mockResolvedValue(notAdmin)
})

describe('POST /api/uploads', () => {
  it('refuse un anonyme (401) sans toucher au stockage', async () => {
    const res = await POST(postRequest({ kind: 'album', slug: 's' }, png()))
    expect(res.status).toBe(401)
    expect(upload).not.toHaveBeenCalled()
  })

  it('refuse un simple utilisateur pour un album (403)', async () => {
    requireAuth.mockResolvedValue({ authenticated: true, session: session(7) })
    const res = await POST(postRequest({ kind: 'album', slug: 's' }, png()))
    expect(res.status).toBe(403)
    expect(upload).not.toHaveBeenCalled()
  })

  it('accepte un admin et renvoie l’URL publique', async () => {
    asAdmin()
    const res = await POST(postRequest({ kind: 'album', slug: 'Mon Album' }, png()))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.data.url).toMatch(/^https:\/\/cdn\.test\/mon-album-\d+\.png$/)
    expect(upload).toHaveBeenCalledTimes(1)
  })

  it('refuse un faux PNG (HTML renommé) même pour un admin (400)', async () => {
    asAdmin()
    const fake = new File(['<script>alert(1)</script>'], 'x.png', { type: 'image/png' })
    const res = await POST(postRequest({ kind: 'album', slug: 's' }, fake))
    expect(res.status).toBe(400)
    expect(upload).not.toHaveBeenCalled()
  })

  it('refuse un fichier trop gros (413)', async () => {
    asAdmin()
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' })
    const res = await POST(postRequest({ kind: 'album', slug: 's' }, big))
    expect(res.status).toBe(413)
  })

  it('refuse un kind inconnu (400)', async () => {
    asAdmin()
    const res = await POST(postRequest({ kind: 'lyrics', slug: 's' }, png()))
    expect(res.status).toBe(400)
  })

  it('un utilisateur peut envoyer son avatar, rangé dans son propre dossier', async () => {
    requireAuth.mockResolvedValue({ authenticated: true, session: session(7) })
    const res = await POST(postRequest({ kind: 'avatar', slug: 'ignored' }, png()))
    expect(res.status).toBe(200)
    expect(upload.mock.calls[0][0]).toMatch(/^7\/avatar-\d+\.png$/)
  })
})

describe('DELETE /api/uploads', () => {
  const del = (body: unknown) =>
    new NextRequest('http://localhost/api/uploads', {
      method: 'DELETE',
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    })

  it('refuse un anonyme (401)', async () => {
    const res = await DELETE(del({ kind: 'avatar', path: '7/a.png' }))
    expect(res.status).toBe(401)
    expect(remove).not.toHaveBeenCalled()
  })

  it('un utilisateur ne peut pas supprimer l’avatar d’un autre (403)', async () => {
    requireAuth.mockResolvedValue({ authenticated: true, session: session(7) })
    const res = await DELETE(del({ kind: 'avatar', path: '8/a.png' }))
    expect(res.status).toBe(403)
    expect(remove).not.toHaveBeenCalled()
  })

  it('un utilisateur peut supprimer son propre avatar', async () => {
    requireAuth.mockResolvedValue({ authenticated: true, session: session(7) })
    const res = await DELETE(del({ kind: 'avatar', path: '7/a.png' }))
    expect(res.status).toBe(200)
    expect(remove).toHaveBeenCalledWith(['7/a.png'])
  })

  it('refuse une traversée de dossier (400)', async () => {
    requireAuth.mockResolvedValue({ authenticated: true, session: session(7) })
    const res = await DELETE(del({ kind: 'avatar', path: '7/../8/a.png' }))
    expect(res.status).toBe(400)
  })

  it('un utilisateur ne peut pas supprimer une pochette d’album (403)', async () => {
    requireAuth.mockResolvedValue({ authenticated: true, session: session(7) })
    const res = await DELETE(del({ kind: 'album', path: 'x.png' }))
    expect(res.status).toBe(403)
  })
})

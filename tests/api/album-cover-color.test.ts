import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock, coverColorUpdate } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  coverColorUpdate: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    album: { findUnique: vi.fn(), update: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(async () => undefined), logModificationDansTransaction: vi.fn(async () => ({ id_historique: 1 })), getChangedFields: vi.fn(() => ({ avant: {}, apres: {}, champs: [] })) }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))
vi.mock('@/lib/cover-color', () => ({ coverColorUpdate: (...args: unknown[]) => coverColorUpdate(...args) }))

import { PUT as updateAlbum } from '@/app/api/albums/[slug]/route'

const ANCIENNE = 'https://abcd.supabase.co/storage/v1/object/public/covers/ancienne.webp'
const NOUVELLE = 'https://abcd.supabase.co/storage/v1/object/public/covers/nouvelle.webp'

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
  prismaMock.album.findUnique.mockResolvedValue({ id_album: 4, titre: 'Rythmes de foi', slug: 'rythmes', couverture: ANCIENNE, artiste: { nom: 'A' } })
  prismaMock.album.update.mockImplementation(async ({ data }: { data: object }) => ({ id_album: 4, titre: 'Rythmes de foi', slug: 'rythmes', artiste: { nom: 'A' }, ...data }))
})

describe('couleur de la couverture enregistrée avec l’album (UI-22)', () => {
  it('nouvelle couverture → couleur calculée par rapport à l’ancienne et enregistrée', async () => {
    coverColorUpdate.mockResolvedValue({ couleur_dominante: '#C2512B' })
    const res = await updateAlbum(
      new NextRequest('http://localhost/api/albums/rythmes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couverture: NOUVELLE }),
      }),
      { params: Promise.resolve({ slug: 'rythmes' }) }
    )
    expect(res.status).toBe(200)
    expect(coverColorUpdate).toHaveBeenCalledWith(NOUVELLE, ANCIENNE)
    expect(prismaMock.album.update.mock.calls[0][0].data).toMatchObject({ couverture: NOUVELLE, couleur_dominante: '#C2512B' })
  })
})

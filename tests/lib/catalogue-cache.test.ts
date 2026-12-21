import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'

const { cacheCalls, revalidateTag, getServerSession, prismaMock } = vi.hoisted(() => ({
  cacheCalls: [] as Array<{ keys: string[]; options: { revalidate?: number; tags?: string[] } }>,
  revalidateTag: vi.fn(),
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    chanson: { findUnique: vi.fn(), delete: vi.fn() },
    // DB-06 : la suppression retire aussi les favoris, dans une transaction
    favori: { deleteMany: vi.fn(async () => ({ count: 0 })) },
    historiqueModification: { create: vi.fn(async () => ({ id_historique: 1 })) },
    $transaction: vi.fn(async (cb: (c: unknown) => unknown) => cb(prismaMockRef)),
  },
}))

// Le mock se référence lui-même : suppression, favoris et journal sur le même client
const prismaMockRef = prismaMock

vi.mock('next/cache', () => ({
  unstable_cache: (fn: unknown, keys: string[], options: { revalidate?: number; tags?: string[] }) => {
    cacheCalls.push({ keys, options })
    return fn
  },
  revalidateTag: (tag: string) => revalidateTag(tag),
}))
vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(), getChangedFields: vi.fn(), logModificationDansTransaction: vi.fn(async () => ({ id_historique: 1 })) }))

import { CATALOGUE_CACHE_TAG, HOME_REVALIDATE_SECONDS } from '@/lib/data/home'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'
import { DELETE as deleteChanson } from '@/app/api/chansons/[slug]/route'

beforeEach(() => {
  revalidateTag.mockClear()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
})

describe('cache de l’accueil (UI-05)', () => {
  it('données de l’accueil mises en cache 60 s, étiquetées « catalogue »', () => {
    const home = cacheCalls.find(c => c.keys.includes('home-data'))
    expect(home?.options).toEqual({ revalidate: HOME_REVALIDATE_SECONDS, tags: [CATALOGUE_CACHE_TAG] })
    expect(HOME_REVALIDATE_SECONDS).toBe(60)
  })
})

describe('invalidation du catalogue (UI-05)', () => {
  it('réponse réussie → le cache du catalogue est vidé', async () => {
    const handler = invalidatesCatalogue(async () => NextResponse.json({ ok: true }, { status: 201 }))
    await handler()
    expect(revalidateTag).toHaveBeenCalledWith(CATALOGUE_CACHE_TAG)
  })

  it('réponse en erreur → le cache est conservé', async () => {
    const handler = invalidatesCatalogue(async () => NextResponse.json({ error: 'x' }, { status: 400 }))
    await handler()
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it('suppression d’une chanson par l’admin → accueil rafraîchi', async () => {
    prismaMock.chanson.findUnique.mockResolvedValue({
      id_chanson: 7, titre: 'T', slug: 't', artiste: { nom: 'A' }, album: null,
    })
    prismaMock.chanson.delete.mockResolvedValue({})
    const res = await deleteChanson(new NextRequest('http://localhost/api/chansons/t', { method: 'DELETE' }), {
      params: Promise.resolve({ slug: 't' }),
    })
    expect(res.status).toBe(200)
    expect(revalidateTag).toHaveBeenCalledWith(CATALOGUE_CACHE_TAG)
  })

  it('chanson introuvable (404) → pas d’invalidation', async () => {
    prismaMock.chanson.findUnique.mockResolvedValue(null)
    const res = await deleteChanson(new NextRequest('http://localhost/api/chansons/x', { method: 'DELETE' }), {
      params: Promise.resolve({ slug: 'x' }),
    })
    expect(res.status).toBe(404)
    expect(revalidateTag).not.toHaveBeenCalled()
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock, revalidateTag, notFound } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  revalidateTag: vi.fn(),
  notFound: vi.fn(() => { throw new Error('NEXT_NOT_FOUND') }),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    parametre: { upsert: vi.fn() },
    chanson: { findMany: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('next/cache', () => ({ revalidateTag: (tag: string) => revalidateTag(tag), unstable_cache: (fn: unknown) => fn }))
vi.mock('next/navigation', () => ({ notFound: () => notFound() }))

import { POST as saveParametre } from '@/app/api/parametres/route'
import { getChansonsByMoment } from '@/lib/data/moments'
import MomentPage from '@/app/(public)/moments/[slug]/page'
import { CATALOGUE_CACHE_TAG } from '@/lib/data/home'

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
})

describe('chant du jour choisi par l’admin (UI-16)', () => {
  it('enregistrement du paramètre → accueil rafraîchi immédiatement', async () => {
    prismaMock.parametre.upsert.mockResolvedValue({ cle: 'chant_du_jour', valeur: 'a-toi-la-gloire' })
    const res = await saveParametre(
      new NextRequest('http://localhost/api/parametres', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cle: 'chant_du_jour', valeur: 'a-toi-la-gloire', groupe: 'accueil' }),
      }),
      { params: Promise.resolve({}) }
    )
    expect(res.status).toBe(200)
    expect(revalidateTag).toHaveBeenCalledWith(CATALOGUE_CACHE_TAG)
  })
})

describe('page d’un moment (UI-16)', () => {
  it('chants du moment, par ordre alphabétique', async () => {
    prismaMock.chanson.findMany.mockResolvedValue([])
    await getChansonsByMoment('mariage')
    const args = prismaMock.chanson.findMany.mock.calls[0][0]
    expect(args.where).toEqual({ moments: { has: 'mariage' } })
    expect(args.orderBy).toEqual({ titre: 'asc' })
  })

  it('moment inconnu → 404 sans lecture en base', async () => {
    await expect(MomentPage({ params: Promise.resolve({ slug: 'anniversaire' }) })).rejects.toThrow('NEXT_NOT_FOUND')
    expect(prismaMock.chanson.findMany).not.toHaveBeenCalled()
  })
})

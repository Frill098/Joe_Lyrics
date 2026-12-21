import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    chanson: { create: vi.fn(), findMany: vi.fn(), count: vi.fn() },
    historiqueModification: { create: vi.fn(async () => ({ id_historique: 1 })) },
    // DB-12 : la création passe par une transaction ; le callback reçoit le client
    $transaction: vi.fn(async (cb: (c: unknown) => unknown) => cb(prismaMockRef)),
  },
}))

// Le mock se référence lui-même dans $transaction (création et journal sur le même client)
const prismaMockRef = prismaMock

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/audit-log', () => ({ logModification: vi.fn(async () => undefined), logModificationDansTransaction: vi.fn(async () => ({ id_historique: 1 })) }))
vi.mock('@/lib/notifications', () => ({ notifyNewSong: vi.fn(async () => undefined), notifyArtisteSubscribers: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))

import { POST as createChanson } from '@/app/api/chansons/route'

const ctx = { params: Promise.resolve({}) }

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
  prismaMock.chanson.create.mockResolvedValue({
    id_chanson: 3, titre: 'T', slug: 't', est_single: true, youtube_url: null,
    image_url: null, moments: [], artiste: { nom: 'A' }, album: null,
  })
})

function requete(body: Record<string, unknown>) {
  return new NextRequest('http://localhost/api/chansons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ titre: 'T', slug: 't', id_artiste: 1, ...body }),
  })
}

/**
 * Le formulaire envoie « image_url », mais la route construisait son objet champ par champ
 * sans le reprendre : l'image n'arrivait jamais en base, et aucune erreur ne le signalait.
 * Un test du seul schéma ne suffit pas à couvrir ce trou — d'où ce test de la route.
 */
describe('image d’une chanson — API (création)', () => {
  it('enregistre l’image envoyée par le formulaire', async () => {
    const res = await createChanson(requete({ image_url: 'https://exemple.com/pochette.jpg' }), ctx)
    expect(res.status).toBe(201)
    expect(prismaMock.chanson.create.mock.calls[0][0].data.image_url).toBe('https://exemple.com/pochette.jpg')
  })

  it('accepte une chanson sans image', async () => {
    const res = await createChanson(requete({}), ctx)
    expect(res.status).toBe(201)
    expect(prismaMock.chanson.create.mock.calls[0][0].data.image_url).toBeUndefined()
  })

  it('refuse une adresse d’image invalide (au lieu de la perdre en silence)', async () => {
    const res = await createChanson(requete({ image_url: 'pas-une-url' }), ctx)
    expect(res.status).toBe(400)
    expect(prismaMock.chanson.create).not.toHaveBeenCalled()
  })
})

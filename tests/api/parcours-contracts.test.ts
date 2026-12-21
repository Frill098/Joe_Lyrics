import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { create: vi.fn(), findUnique: vi.fn() },
    favori: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
    chanson: { findMany: vi.fn(), count: vi.fn() },
    artiste: { findUnique: vi.fn(), findMany: vi.fn() },
    album: { findMany: vi.fn() },
    abonnement: { findFirst: vi.fn(), create: vi.fn() },
    commentaire: { findMany: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/password', () => ({ hashPassword: async () => 'hashed' }))

import { POST as register } from '@/app/api/utilisateurs/route'
import { GET as getFavoris, POST as addFavori, DELETE as removeFavori } from '@/app/api/favoris/route'
import { POST as subscribe } from '@/app/api/abonnements/route'
import { GET as listCommentaires } from '@/app/api/commentaires/route'
import { GET as listChansons } from '@/app/api/chansons/route'

const ctx = { params: Promise.resolve({}) }
const session = (id: number) => ({ user: { id: String(id), role: 'user', name: 'n', email: 'n@n.fr' } })
const json = (url: string, method: string, body: unknown) =>
  new NextRequest(`http://localhost${url}`, { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })
const call = (url: string, method = 'GET') => new NextRequest(`http://localhost${url}`, { method })

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue(null)
})

describe('BUG-01 — inscription', () => {
  it('accepte exactement le corps envoyé par la page (nom, email, motDePasse)', async () => {
    prismaMock.utilisateur.create.mockResolvedValue({ id_utilisateur: 1, nom: 'Jo', email: 'jo@mail.com', role: 'user' })
    const res = await register(json('/api/utilisateurs', 'POST', { nom: 'Jo', email: 'jo@mail.com', motDePasse: 'Aaaa1111!' }))
    expect(res.status).toBe(201)
  })

  it('email déjà pris → 409 avec un message lisible', async () => {
    const dup = new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' })
    prismaMock.utilisateur.create.mockRejectedValue(dup)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await register(json('/api/utilisateurs', 'POST', { nom: 'Jo', email: 'jo@mail.com', motDePasse: 'Aaaa1111!' }))
    expect(res.status).toBe(409)
    expect((await res.json()).error).toMatch(/existe déjà/)
  })

  it('l’ancien nom de champ mot_de_passe est refusé (400), pas un 500', async () => {
    const res = await register(json('/api/utilisateurs', 'POST', { nom: 'Jo', email: 'jo@mail.com', mot_de_passe: 'Aaaa1111!' }))
    expect(res.status).toBe(400)
  })
})

describe('BUG-03 — commentaires', () => {
  it('sans chanson_id → 400 (jamais les commentaires de tout le site)', async () => {
    expect((await listCommentaires(call('/api/commentaires'))).status).toBe(400)
    expect(prismaMock.commentaire.findMany).not.toHaveBeenCalled()
  })

  it('filtre sur la chanson demandée et applique le tri « oldest »', async () => {
    prismaMock.commentaire.findMany.mockResolvedValue([])
    const res = await listCommentaires(call('/api/commentaires?chanson_id=7&sort=oldest'))
    expect(res.status).toBe(200)
    const args = prismaMock.commentaire.findMany.mock.calls[0][0]
    expect(args.where).toEqual({ id_chanson: 7 })
    expect(args.orderBy).toEqual({ date_commentaire: 'asc' })
  })
})

describe('BUG-04 — abonnement', () => {
  const post = (body: unknown) => subscribe(json('/api/abonnements', 'POST', body))

  it('anonyme → 401', async () => {
    expect((await post({ id_artiste: 1 })).status).toBe(401)
  })

  it('utilise la session, ignore un id_utilisateur du corps → 201', async () => {
    getServerSession.mockResolvedValue(session(5))
    prismaMock.artiste.findUnique.mockResolvedValue({ id_artiste: 1, nom: 'A' })
    prismaMock.abonnement.findFirst.mockResolvedValue(null)
    prismaMock.abonnement.create.mockResolvedValue({ id_abonnement: 1 })
    const res = await post({ id_artiste: 1, id_utilisateur: 99 })
    expect(res.status).toBe(201)
    expect(prismaMock.abonnement.create.mock.calls[0][0].data).toEqual({ id_utilisateur: 5, id_artiste: 1 })
  })
})

describe('BUG-05 — retrait d’un favori', () => {
  it('DELETE avec paramètres d’URL (comme la Bibliothèque) → 200, limité à la session', async () => {
    getServerSession.mockResolvedValue(session(5))
    prismaMock.favori.deleteMany.mockResolvedValue({ count: 1 })
    const res = await removeFavori(call('/api/favoris?type_favori=chanson&id_element=3', 'DELETE'), ctx)
    expect(res.status).toBe(200)
    expect(prismaMock.favori.deleteMany.mock.calls[0][0].where).toEqual({ id_utilisateur: 5, id_cible: 3, type_cible: 'chanson' })
  })

  it('favori inexistant → 404 ; paramètres manquants → 400', async () => {
    getServerSession.mockResolvedValue(session(5))
    prismaMock.favori.deleteMany.mockResolvedValue({ count: 0 })
    expect((await removeFavori(call('/api/favoris?type_favori=album&id_element=3', 'DELETE'), ctx)).status).toBe(404)
    expect((await removeFavori(call('/api/favoris', 'DELETE'), ctx)).status).toBe(400)
  })

  it('l’ajout d’un favori d’album est accepté (bouton de la page album)', async () => {
    getServerSession.mockResolvedValue(session(5))
    prismaMock.favori.findFirst.mockResolvedValue(null)
    prismaMock.favori.create.mockResolvedValue({ id_favori: 1 })
    const res = await addFavori(call('/api/favoris?type_favori=album&id_element=4', 'POST'), ctx)
    expect(res.status).toBe(201)
    expect(prismaMock.favori.create.mock.calls[0][0].data).toEqual({ id_utilisateur: 5, id_cible: 4, type_cible: 'album' })
  })
})

describe('BUG-07 — chansons populaires', () => {
  it('sort=populaire trie par nombre d’écoutes, pas par titre', async () => {
    prismaMock.chanson.findMany.mockResolvedValue([])
    prismaMock.chanson.count.mockResolvedValue(0)
    await listChansons(call('/api/chansons?sort=populaire&limit=8'))
    expect(prismaMock.chanson.findMany.mock.calls[0][0].orderBy[0]).toEqual({ ecoutes: { _count: 'desc' } })
  })
})

describe('BUG-09 — favoris hydratés', () => {
  it('renvoie titre, slug et artiste (plus de liens /chansons/undefined)', async () => {
    getServerSession.mockResolvedValue(session(5))
    prismaMock.favori.findMany.mockResolvedValue([
      { id_favori: 1, id_utilisateur: 5, type_cible: 'chanson', id_cible: 9, date_ajout: new Date() },
      { id_favori: 2, id_utilisateur: 5, type_cible: 'chanson', id_cible: 404, date_ajout: new Date() },
    ])
    prismaMock.chanson.findMany.mockResolvedValue([
      { id_chanson: 9, titre: 'Louange', slug: 'louange', artiste: { nom: 'Joe', slug: 'joe' }, album: null },
    ])
    prismaMock.artiste.findMany.mockResolvedValue([])
    prismaMock.album.findMany.mockResolvedValue([])

    const body = await (await getFavoris(call('/api/favoris?type_cible=chanson'), ctx)).json()
    expect(body.data).toHaveLength(1) // le favori dont la chanson a disparu est ignoré
    expect(body.data[0].chanson).toMatchObject({ titre: 'Louange', slug: 'louange' })
    // une seule requête par type : pas de N+1
    expect(prismaMock.chanson.findMany).toHaveBeenCalledTimes(1)
  })
})

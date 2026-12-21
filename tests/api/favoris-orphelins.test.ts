import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock, tx } = vi.hoisted(() => {
  const tx = {
    chanson: { delete: vi.fn() },
    artiste: { delete: vi.fn() },
    album: { delete: vi.fn() },
    favori: { deleteMany: vi.fn() },
    historiqueModification: { create: vi.fn() },
  }
  return {
    getServerSession: vi.fn(),
    tx,
    prismaMock: {
      utilisateur: { findUnique: vi.fn() },
      chanson: { findUnique: vi.fn(), delete: vi.fn() },
      artiste: { findUnique: vi.fn(), delete: vi.fn() },
      album: { findUnique: vi.fn(), delete: vi.fn() },
      favori: { deleteMany: vi.fn() },
      historiqueModification: { create: vi.fn() },
      $transaction: vi.fn(async (cb: (c: typeof tx) => unknown) => cb(tx)),
    },
  }
})

vi.mock('next-auth', () => ({ getServerSession: (...a: unknown[]) => getServerSession(...a) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))
vi.mock('@/lib/notifications', () => ({ notifyNewSong: vi.fn(), notifyArtisteSubscribers: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }))

import { DELETE as deleteChanson } from '@/app/api/chansons/[slug]/route'
import { DELETE as deleteArtiste } from '@/app/api/artistes/[slug]/route'
import { DELETE as deleteAlbum } from '@/app/api/albums/[slug]/route'

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'A', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
  prismaMock.chanson.findUnique.mockResolvedValue({
    id_chanson: 5, titre: 'T', slug: 't', artiste: { nom: 'A' }, album: null,
  })
  prismaMock.artiste.findUnique.mockResolvedValue({ id_artiste: 8, nom: 'A', slug: 'a', _count: {} })
  prismaMock.album.findUnique.mockResolvedValue({
    id_album: 7, titre: 'Al', slug: 'al', artiste: { nom: 'A' }, _count: {},
  })
  tx.historiqueModification.create.mockResolvedValue({ id_historique: 1 })
  tx.favori.deleteMany.mockResolvedValue({ count: 0 })
})

const ctx = (slug: string) => ({ params: Promise.resolve({ slug }) })
const req = (url: string) => new NextRequest(url, { method: 'DELETE' })

/**
 * DB-06 : Favori.id_cible est polymorphe (pas de clé étrangère), donc PostgreSQL ne peut pas
 * cascader. Sans nettoyage, supprimer une chanson laisse des favoris pointant vers le vide :
 * ils apparaissent dans « mes favoris » et provoquent des erreurs à l'affichage.
 */
describe('favoris orphelins (DB-06)', () => {
  it('supprimer une chanson retire ses favoris', async () => {
    const res = await deleteChanson(req('http://localhost/api/chansons/t'), ctx('t'))
    expect(res.status).toBe(200)
    expect(tx.favori.deleteMany).toHaveBeenCalledWith({
      where: { type_cible: 'chanson', id_cible: 5 },
    })
  })

  it('supprimer un artiste retire ses favoris', async () => {
    const res = await deleteArtiste(req('http://localhost/api/artistes/a'), ctx('a'))
    expect(res.status).toBe(200)
    expect(tx.favori.deleteMany).toHaveBeenCalledWith({
      where: { type_cible: 'artiste', id_cible: 8 },
    })
  })

  it('supprimer un album retire ses favoris', async () => {
    const res = await deleteAlbum(req('http://localhost/api/albums/al'), ctx('al'))
    expect(res.status).toBe(200)
    expect(tx.favori.deleteMany).toHaveBeenCalledWith({
      where: { type_cible: 'album', id_cible: 7 },
    })
  })

  it('le nettoyage est dans la même transaction que la suppression', async () => {
    await deleteChanson(req('http://localhost/api/chansons/t'), ctx('t'))
    // Sinon une panne entre les deux laisserait soit l'entité, soit les favoris orphelins
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1)
    expect(prismaMock.favori.deleteMany).not.toHaveBeenCalled()
  })
})

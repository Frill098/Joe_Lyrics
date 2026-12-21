import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { getServerSession, prismaMock } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  prismaMock: {
    utilisateur: { findUnique: vi.fn() },
    chanson: { findUnique: vi.fn(), update: vi.fn() },
  },
}))

vi.mock('next-auth', () => ({ getServerSession: (...args: unknown[]) => getServerSession(...args) }))
vi.mock('@/lib/auth', () => ({ authOptions: {} }))
vi.mock('@/lib/prisma', () => ({ prisma: prismaMock, default: prismaMock }))

import { POST as uploadLyrics } from '@/app/api/lyrics/upload/route'
import { extractLyricsText, MAX_LYRICS_FILE_SIZE } from '@/lib/lyrics-import'

const ctx = { params: Promise.resolve({}) }
const DOCX_HEADER = [0x50, 0x4b, 0x03, 0x04]

beforeEach(() => {
  vi.clearAllMocks()
  getServerSession.mockResolvedValue({ user: { id: '1', role: 'admin', name: 'a', email: 'a@a.fr' } })
  prismaMock.utilisateur.findUnique.mockResolvedValue({ role: 'admin' })
  prismaMock.chanson.findUnique.mockResolvedValue({ id_chanson: 7 })
})

describe('SEC-16 — import de fichiers de paroles', () => {
  it('limite à 2 Mo', () => {
    expect(MAX_LYRICS_FILE_SIZE).toBe(2 * 1024 * 1024)
  })

  it('extractLyricsText refuse un fichier de plus de 2 Mo avec un message clair', async () => {
    const big = new Uint8Array(MAX_LYRICS_FILE_SIZE + 1)
    big.set(DOCX_HEADER)
    await expect(extractLyricsText('paroles.docx', big)).rejects.toThrow('2 Mo')
  })

  it('la route répond 413 sans lire le fichier quand il dépasse 2 Mo', async () => {
    const big = new Uint8Array(MAX_LYRICS_FILE_SIZE + 1)
    big.set(DOCX_HEADER)
    const file = new File([big], 'paroles.docx')
    const readSpy = vi.spyOn(file, 'arrayBuffer')
    const form = new FormData()
    form.set('file', file)
    form.set('chanson_id', '7')

    const res = await uploadLyrics(new NextRequest('http://localhost/api/lyrics/upload', { method: 'POST', body: form }), ctx)
    expect(res.status).toBe(413)
    expect((await res.json()).error).toMatch(/2 Mo/)
    expect(readSpy).not.toHaveBeenCalled()
    expect(prismaMock.chanson.update).not.toHaveBeenCalled()
  })
})

import { describe, it, expect, vi, beforeAll } from 'vitest'
import sharp from 'sharp'
import { computeCoverColor, coverColorUpdate, isColorSourceAllowed, MAX_COVER_BYTES } from '@/lib/cover-color'

const COVER = 'https://abcd.supabase.co/storage/v1/object/public/covers/album.webp'
let redPng: Buffer

beforeAll(async () => {
  redPng = await sharp({ create: { width: 8, height: 8, channels: 3, background: { r: 194, g: 81, b: 43 } } }).png().toBuffer()
})

const response = (body: BodyInit | null, init: ResponseInit = {}) => new Response(body, { status: 200, ...init })

describe('sources autorisées (UI-22)', () => {
  it.each([
    COVER,
    'https://zzzz.supabase.co/storage/v1/object/public/photos/a.jpg',
    'https://i.ytimg.com/vi/abc/hqdefault.jpg',
  ])('%s → autorisée', url => {
    expect(isColorSourceAllowed(url)).toBe(true)
  })

  it.each([
    ['http non sécurisé', 'http://abcd.supabase.co/storage/v1/object/public/a.jpg'],
    ['stockage non public', 'https://abcd.supabase.co/storage/v1/object/sign/a.jpg'],
    ['autre domaine', 'https://exemple.com/a.jpg'],
    ['faux sous-domaine', 'https://supabase.co.exemple.com/storage/v1/object/public/a.jpg'],
    ['adresse interne', 'https://169.254.169.254/latest/meta-data'],
    ['adresse invalide', 'pas une url'],
  ])('%s → refusée', (_label, url) => {
    expect(isColorSourceAllowed(url)).toBe(false)
  })
})

describe('calcul de la couleur dominante (UI-22)', () => {
  it('image valide → couleur #RRGGBB proche de la teinte réelle', async () => {
    const fetchImpl = vi.fn(async () => response(new Uint8Array(redPng)))
    const color = await computeCoverColor(COVER, fetchImpl)
    expect(color).toMatch(/^#[0-9A-F]{6}$/)
    const [r, g, b] = [1, 3, 5].map(i => parseInt(color!.slice(i, i + 2), 16))
    expect(Math.abs(r - 194) + Math.abs(g - 81) + Math.abs(b - 43)).toBeLessThan(40)
    expect(fetchImpl).toHaveBeenCalledWith(COVER, expect.objectContaining({ redirect: 'error' }))
  })

  it('source refusée → null, sans téléchargement', async () => {
    const fetchImpl = vi.fn()
    expect(await computeCoverColor('https://exemple.com/a.jpg', fetchImpl)).toBeNull()
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it.each([
    ['réponse 404', () => response('introuvable', { status: 404 })],
    ['fichier trop lourd', () => response(new Uint8Array(MAX_COVER_BYTES + 1))],
    ['fichier qui n’est pas une image', () => response('<html></html>')],
  ])('%s → null (l’enregistrement continue)', async (_label, make) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await computeCoverColor(COVER, vi.fn(async () => make()))).toBeNull()
  })

  it('erreur réseau → null', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await computeCoverColor(COVER, vi.fn(async () => { throw new Error('réseau') }))).toBeNull()
  })
})

describe('couleur enregistrée avec un album (UI-22)', () => {
  it('couverture absente de la requête : couleur inchangée', async () => {
    expect(await coverColorUpdate(undefined, COVER)).toEqual({})
  })

  it('couverture retirée : couleur effacée', async () => {
    expect(await coverColorUpdate(null, COVER)).toEqual({ couleur_dominante: null })
  })

  it('même couverture : pas de recalcul', async () => {
    const fetchImpl = vi.fn()
    expect(await coverColorUpdate(COVER, COVER, fetchImpl)).toEqual({})
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('nouvelle couverture : couleur recalculée', async () => {
    const fetchImpl = vi.fn(async () => response(new Uint8Array(redPng)))
    const result = await coverColorUpdate(COVER, 'https://abcd.supabase.co/storage/v1/object/public/covers/ancienne.webp', fetchImpl)
    expect(result.couleur_dominante).toMatch(/^#[0-9A-F]{6}$/)
  })
})

import { describe, it, expect } from 'vitest'
import { detectImageMime, sanitizeSlug, buildObjectPath, isSafeObjectPath, isOwnAvatarPath } from '@/lib/upload-validation'

const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46])
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])
const WEBP = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50])

describe('detectImageMime (magic bytes)', () => {
  it('reconnaît JPEG, PNG et WebP', () => {
    expect(detectImageMime(JPEG)).toBe('image/jpeg')
    expect(detectImageMime(PNG)).toBe('image/png')
    expect(detectImageMime(WEBP)).toBe('image/webp')
  })
  it('refuse un exécutable ou du HTML déguisé en image', () => {
    expect(detectImageMime(new TextEncoder().encode('<html><script>alert(1)</script>'))).toBeNull()
    expect(detectImageMime(Uint8Array.from([0x4d, 0x5a, 0x90, 0]))).toBeNull()
  })
  it('refuse un fichier vide ou trop court', () => {
    expect(detectImageMime(new Uint8Array())).toBeNull()
    expect(detectImageMime(Uint8Array.from([0xff, 0xd8]))).toBeNull()
  })
})

describe('sanitizeSlug', () => {
  it('ne garde que [a-z0-9-] et borne la longueur', () => {
    expect(sanitizeSlug('../../Étienne & Co!')).toBe('tienne-co')
    expect(sanitizeSlug('a'.repeat(200)).length).toBeLessThanOrEqual(60)
  })
  it('replie sur « fichier » si rien ne reste', () => {
    expect(sanitizeSlug('***')).toBe('fichier')
  })
})

describe('chemins d’objets', () => {
  it('construit l’extension depuis le type détecté, pas depuis le nom', () => {
    expect(buildObjectPath('album', 'mon-album', 1, 'image/png', 123)).toBe('mon-album-123.png')
  })
  it('range les avatars dans le dossier de l’utilisateur', () => {
    expect(buildObjectPath('avatar', 'x', 42, 'image/webp', 5)).toBe('42/avatar-5.webp')
  })
  it('isSafeObjectPath refuse traversée, chemin absolu et chemins vides', () => {
    expect(isSafeObjectPath('a/b.png')).toBe(true)
    for (const p of ['../a.png', '/a.png', 'a/../b.png', '', 'a\\b.png']) expect(isSafeObjectPath(p)).toBe(false)
  })
  it('isOwnAvatarPath n’autorise que le dossier de l’utilisateur', () => {
    expect(isOwnAvatarPath('42/avatar-5.webp', 42)).toBe(true)
    expect(isOwnAvatarPath('43/avatar-5.webp', 42)).toBe(false)
    expect(isOwnAvatarPath('42/../43/a.png', 42)).toBe(false)
    expect(isOwnAvatarPath('420/a.png', 42)).toBe(false)
  })
})

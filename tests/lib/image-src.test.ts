import { describe, it, expect } from 'vitest'
import { isOptimizableImage } from '@/lib/image-src'

const SUPABASE = 'https://abcd.supabase.co'

describe('isOptimizableImage (UI-10)', () => {
  it.each([
    'https://abcd.supabase.co/storage/v1/object/public/covers/a.jpg',
    'https://i.ytimg.com/vi/xyz/hqdefault.jpg',
    '/images/logo.png',
  ])('%s → optimisée par next/image', src => {
    expect(isOptimizableImage(src, SUPABASE)).toBe(true)
  })

  it.each([
    ['autre domaine', 'https://exemple.com/a.jpg'],
    ['Supabase hors du stockage public', 'https://abcd.supabase.co/storage/v1/object/sign/a.jpg'],
    ['autre projet Supabase', 'https://zzzz.supabase.co/storage/v1/object/public/a.jpg'],
    ['http non sécurisé', 'http://i.ytimg.com/vi/xyz/hqdefault.jpg'],
    ['aperçu local (blob)', 'blob:https://joelyrics.bj/123'],
    ['image en ligne (data)', 'data:image/png;base64,AAAA'],
    ['URL protocole-relatif', '//exemple.com/a.jpg'],
    ['adresse invalide', 'https://'],
  ])('%s → servie telle quelle (pas d’erreur next/image)', (_label, src) => {
    expect(isOptimizableImage(src, SUPABASE)).toBe(false)
  })

  it('sans URL Supabase configurée, seules les miniatures YouTube et les chemins locaux passent', () => {
    expect(isOptimizableImage('https://abcd.supabase.co/storage/v1/object/public/a.jpg', undefined)).toBe(false)
    expect(isOptimizableImage('https://i.ytimg.com/vi/x/0.jpg', undefined)).toBe(true)
  })
})

// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import type { ComponentType } from 'react'
import HomeLoading from '@/app/(public)/loading'
import ChansonsLoading from '@/app/(public)/chansons/loading'
import ChansonLoading from '@/app/(public)/chansons/[slug]/loading'
import AlbumsLoading from '@/app/(public)/albums/loading'
import AlbumLoading from '@/app/(public)/albums/[slug]/loading'
import ArtistesLoading from '@/app/(public)/artistes/loading'
import ArtisteLoading from '@/app/(public)/artistes/[slug]/loading'
import SearchLoading from '@/app/(public)/search/loading'
import BibliothequeLoading from '@/app/(public)/bibliotheque/loading'
import MomentLoading from '@/app/(public)/moments/[slug]/loading'

afterEach(cleanup)

const ROUTES: Array<[string, ComponentType]> = [
  ['accueil', HomeLoading],
  ['liste des chansons', ChansonsLoading],
  ['chanson', ChansonLoading],
  ['liste des albums', AlbumsLoading],
  ['album', AlbumLoading],
  ['liste des artistes', ArtistesLoading],
  ['artiste', ArtisteLoading],
  ['recherche', SearchLoading],
  ['bibliothèque', BibliothequeLoading],
  ['moment', MomentLoading],
]

describe('squelettes par route (UI-07)', () => {
  it.each(ROUTES)('%s : squelette annoncé aux lecteurs d’écran, sans spinner', (_name, Loading) => {
    const { container } = render(<Loading />)
    expect(screen.getAllByRole('status')[0].textContent).toContain('Chargement')
    expect(container.querySelector('.skeleton')).not.toBeNull()
    expect(container.querySelector('.animate-spin')).toBeNull()
  })
})

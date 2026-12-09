// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react'

const { nav } = vi.hoisted(() => ({
  nav: { pathname: '/', query: '', push: vi.fn() },
}))

vi.mock('next/navigation', () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.query),
  useRouter: () => ({ push: nav.push, replace: nav.push }),
}))

import MobileBottomNav from '@/components/layout/MobileBottomNav'
import SearchPage from '@/app/(public)/search/page'

beforeEach(() => {
  nav.pathname = '/'
  nav.query = ''
  nav.push.mockClear()
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ data: { all: [] } }), { status: 200 })))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('barre d’onglets mobile (UI-11)', () => {
  it('4 onglets : Accueil, Rechercher, Bibliothèque, Profil', () => {
    render(<MobileBottomNav />)
    const labels = screen.getAllByRole('link').map(link => link.textContent)
    expect(labels).toEqual(['Accueil', 'Rechercher', 'Bibliothèque', 'Profil'])
  })

  it('onglet actif sur une sous-page (bibliothèque → playlists)', () => {
    nav.pathname = '/bibliotheque/playlists'
    render(<MobileBottomNav />)
    expect(screen.getByRole('link', { name: 'Bibliothèque' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'Accueil' }).getAttribute('aria-current')).toBeNull()
  })
})

describe('page Recherche (UI-11)', () => {
  it('sans recherche : champ de saisie et invitation, pas de chargement infini', async () => {
    render(<SearchPage />)
    expect(await screen.findByRole('searchbox', { name: 'Rechercher' })).toBeTruthy()
    expect(screen.getByText(/Cherchez une chanson/)).toBeTruthy()
    expect(screen.queryByRole('status')).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('saisie puis validation → l’adresse porte la recherche', async () => {
    render(<SearchPage />)
    const input = await screen.findByRole('searchbox', { name: 'Rechercher' })
    fireEvent.change(input, { target: { value: 'Gloire à Dieu' } })
    fireEvent.submit(input.closest('form') as HTMLFormElement)
    expect(nav.push).toHaveBeenCalledWith('/search?q=Gloire%20%C3%A0%20Dieu')
  })

  it('avec une recherche dans l’adresse : le champ est prérempli et la recherche lancée', async () => {
    nav.query = 'q=grace'
    render(<SearchPage />)
    const input = (await screen.findByRole('searchbox', { name: 'Rechercher' })) as HTMLInputElement
    expect(input.value).toBe('grace')
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/search?q=grace'))
  })
})

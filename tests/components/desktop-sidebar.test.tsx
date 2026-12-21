// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'

const { nav } = vi.hoisted(() => ({ nav: { pathname: '/' } }))
vi.mock('next/navigation', () => ({ usePathname: () => nav.pathname }))

import DesktopSidebar from '@/components/layout/public/DesktopSidebar'

afterEach(cleanup)

describe('barre latérale PC (UI-12)', () => {
  it('navigation principale : Accueil, Rechercher, Bibliothèque, Playlists', () => {
    render(<DesktopSidebar />)
    const main = screen.getByRole('navigation', { name: 'Navigation principale' })
    expect(within(main).getAllByRole('link').map(l => l.textContent)).toEqual(['Accueil', 'Rechercher', 'Bibliothèque', 'Playlists'])
  })

  it('section Explorer : catalogue et actualités', () => {
    render(<DesktopSidebar />)
    const explore = screen.getByRole('navigation', { name: 'Explorer' })
    expect(within(explore).getAllByRole('link').map(l => l.getAttribute('href'))).toEqual([
      '/chansons', '/albums', '/artistes', '/actualites', '/evenements',
    ])
  })

  it('lien actif marqué (aria-current) y compris sur une sous-page', () => {
    nav.pathname = '/albums/rythmes-de-foi'
    render(<DesktopSidebar />)
    expect(screen.getByRole('link', { name: 'Albums' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'Accueil' }).getAttribute('aria-current')).toBeNull()
  })

  it('masquée sous 1024 px (bascule lg:)', () => {
    const { container } = render(<DesktopSidebar />)
    expect((container.firstElementChild as HTMLElement).className).toMatch(/\bhidden\b.*\blg:block\b/)
  })
})

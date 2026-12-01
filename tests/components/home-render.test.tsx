// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import HorizontalScroller, { ScrollItem } from '@/components/shared/HorizontalScroller'
import FeaturedArtists from '@/components/home/FeaturedArtists'

afterEach(cleanup)

describe('HorizontalScroller (BLD-02)', () => {
  it('affiche le titre, les éléments et le lien « Voir tout »', () => {
    render(
      <HorizontalScroller title="Artistes" viewAllHref="/artistes">
        <ScrollItem>un</ScrollItem>
        <ScrollItem>deux</ScrollItem>
      </HorizontalScroller>
    )
    expect(screen.getByText('Artistes')).toBeTruthy()
    expect(screen.getByText('deux')).toBeTruthy()
    expect(screen.getByRole('link').getAttribute('href')).toBe('/artistes')
  })

  it("n'affiche pas de lien sans viewAllHref", () => {
    render(<HorizontalScroller title="Sans lien"><ScrollItem>x</ScrollItem></HorizontalScroller>)
    expect(screen.queryByRole('link')).toBeNull()
  })
})

describe('FeaturedArtists', () => {
  it('se rend avec des artistes sans erreur « Element type is invalid »', () => {
    const artistes = [{ id_artiste: 1, slug: 'joe', nom: 'Joe', photo: null, biographie: null }]
    render(<FeaturedArtists artistes={artistes as never} />)
    expect(screen.getByText('Joe')).toBeTruthy()
  })
})

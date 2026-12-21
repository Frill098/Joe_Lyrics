// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Skeleton, SkeletonScroller } from '@/components/ui/skeleton'

afterEach(cleanup)

describe('Button (UI-04)', () => {
  it('rend un vrai bouton, de type « button » par défaut, en variante principale', () => {
    render(<Button>Lire les paroles</Button>)
    const button = screen.getByRole('button', { name: 'Lire les paroles' })
    expect(button.getAttribute('type')).toBe('button')
    expect(button.className).toContain('btn-primary')
  })

  it.each([
    ['secondary', 'btn-secondary'],
    ['ghost', 'btn-ghost'],
    ['danger', 'btn-danger'],
  ] as const)('variante %s → classe %s', (variant, expected) => {
    render(<Button variant={variant}>Action</Button>)
    expect(screen.getByRole('button').className).toContain(expected)
  })

  it('bouton icône : carré de 44 px minimum (cible tactile) et libellé accessible', () => {
    render(<Button size="icon" aria-label="Lecture">▶</Button>)
    const button = screen.getByRole('button', { name: 'Lecture' })
    expect(button.className).toMatch(/\bbtn-icon\b/)
  })

  it('transmet type, disabled et les classes supplémentaires', () => {
    render(<Button type="submit" disabled className="w-full">Envoyer</Button>)
    const button = screen.getByRole('button') as HTMLButtonElement
    expect(button.type).toBe('submit')
    expect(button.disabled).toBe(true)
    expect(button.className).toContain('w-full')
  })
})

describe('Card (UI-04)', () => {
  it('surface du thème, sans retour au toucher par défaut', () => {
    render(<Card data-testid="carte">contenu</Card>)
    const card = screen.getByTestId('carte')
    expect(card.className).toContain('theme-card')
    expect(card.className).not.toContain('pressable')
  })

  it('carte interactive : retour au toucher (pressable)', () => {
    render(<Card interactive data-testid="carte">contenu</Card>)
    expect(screen.getByTestId('carte').className).toContain('pressable')
  })

  it('en-tête, titre et contenu se rendent', () => {
    render(
      <Card>
        <CardHeader><CardTitle>Statistiques</CardTitle></CardHeader>
        <CardContent>42</CardContent>
      </Card>
    )
    expect(screen.getByText('Statistiques')).toBeTruthy()
    expect(screen.getByText('42')).toBeTruthy()
  })
})

describe('Squelettes (UI-04)', () => {
  it('Skeleton : bloc animé du thème, ignoré par les lecteurs d’écran', () => {
    render(<Skeleton data-testid="bloc" className="h-4 w-20" />)
    const bloc = screen.getByTestId('bloc')
    expect(bloc.className).toContain('skeleton')
    expect(bloc.getAttribute('aria-hidden')).toBe('true')
  })

  it('SkeletonScroller : reproduit une section défilante et annonce le chargement', () => {
    render(<SkeletonScroller count={4} />)
    const status = screen.getByRole('status')
    expect(status.textContent).toContain('Chargement')
    expect(status.querySelectorAll('[data-slot="skeleton-card"]')).toHaveLength(4)
  })
})

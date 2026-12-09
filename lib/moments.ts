import type { Moment } from '@prisma/client'

export interface MomentInfo {
  value: Moment
  /** Segment d'URL de la page /moments/[slug] */
  slug: string
  label: string
}

/** Moments de chant, dans l'ordre d'affichage (liste validée le 2026-12-09, révisable) */
export const MOMENTS: readonly MomentInfo[] = [
  { value: 'louange', slug: 'louange', label: 'Louange' },
  { value: 'adoration', slug: 'adoration', label: 'Adoration' },
  { value: 'culte_dimanche', slug: 'culte-du-dimanche', label: 'Culte du dimanche' },
  { value: 'mariage', slug: 'mariage', label: 'Mariage' },
  { value: 'veillee', slug: 'veillee', label: 'Veillée' },
  { value: 'obseques', slug: 'obseques', label: 'Obsèques' },
]

export const MOMENT_VALUES = MOMENTS.map(m => m.value) as [Moment, ...Moment[]]

export function momentFromSlug(slug: string): Moment | null {
  return MOMENTS.find(m => m.slug === slug)?.value ?? null
}

export function momentLabel(value: Moment): string {
  return MOMENTS.find(m => m.value === value)?.label ?? value
}

export function momentSlug(value: Moment): string {
  return MOMENTS.find(m => m.value === value)?.slug ?? value
}

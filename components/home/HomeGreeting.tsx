import Link from 'next/link'
import { Search } from 'lucide-react'
import type { Greeting } from '@/lib/greeting'

/** En-tête de l'accueil : salutation et accès direct à la recherche (mobile ; sur PC, la recherche est dans l'en-tête) */
export default function HomeGreeting({ greeting }: { greeting: Greeting }) {
  return (
    <section className="container mx-auto px-4 sm:px-6 pt-6 lg:pt-10 pb-2">
      <p className="text-sm text-fg-muted first-letter:uppercase">{greeting.subtitle}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-fg">{greeting.title}</h1>
      <Link
        href="/search"
        className="lg:hidden mt-4 flex items-center gap-3 h-12 px-4 rounded-xl bg-surface border border-line text-fg-faint"
      >
        <Search size={20} aria-hidden="true" />
        <span className="text-base">Chanson, artiste, paroles…</span>
      </Link>
    </section>
  )
}

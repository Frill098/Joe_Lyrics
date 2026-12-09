'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

interface SearchFormProps {
  initialQuery: string
}

/** Champ de recherche de la page Recherche (cible de l'onglet « Rechercher » sur mobile) */
export default function SearchForm({ initialQuery }: SearchFormProps) {
  const router = useRouter()
  const [value, setValue] = useState(initialQuery)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = value.trim()
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="mb-6 lg:mb-8">
      <label className="flex items-center gap-3 h-12 px-4 rounded-xl theme-input !p-0 !pl-4 focus-within:border-accent-ink">
        <Search size={20} className="shrink-0 text-fg-faint" aria-hidden="true" />
        <span className="sr-only">Rechercher</span>
        <input
          type="search"
          name="q"
          value={value}
          onChange={event => setValue(event.target.value)}
          placeholder="Chanson, artiste, album, paroles…"
          enterKeyHint="search"
          autoFocus={!initialQuery}
          className="flex-1 min-w-0 h-full bg-transparent border-0 outline-none text-base text-fg placeholder:text-fg-faint pr-4"
        />
      </label>
    </form>
  )
}

import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-blue-900">
            JoeLyrics
          </Link>
          
          <div className="hidden md:flex items-center gap-6">
            <Link href="/artistes" className="hover:text-blue-900 transition">
              Artistes
            </Link>
            <Link href="/albums" className="hover:text-blue-900 transition">
              Albums
            </Link>
            <Link href="/chansons" className="hover:text-blue-900 transition">
              Chansons
            </Link>
            <Link href="/actualites" className="hover:text-blue-900 transition">
              Actualités
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="text-sm hover:text-blue-900 transition"
            >
              Mon compte
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}

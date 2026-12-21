import Link from 'next/link'
import { Music2, Users, Disc3, ArrowRight, Sparkles, BookOpen, Download, AlertTriangle } from 'lucide-react'
import PopularSongs from '@/components/home/PopularSongs'
import FeaturedArtists from '@/components/home/FeaturedArtists'
import RecentAlbums from '@/components/home/RecentAlbums'
import { NumberTicker } from '@/components/magicui/number-ticker'
import { getHomeData, type HomeData } from '@/lib/data/home'

// Toujours lu en base : aucune donnée fictive, pas d'état vide mis en cache
export const dynamic = 'force-dynamic'

async function loadHomeData(): Promise<HomeData | null> {
  try {
    return await getHomeData()
  } catch (error) {
    console.error('[accueil] Chargement des données impossible:', error)
    return null
  }
}

const FEATURES = [
  {
    icon: Music2,
    title: 'Paroles synchronisées',
    description: 'Suivez les paroles ligne par ligne pendant la lecture de la chanson.',
  },
  {
    icon: Download,
    title: 'Téléchargement',
    description: 'Récupérez les paroles en PDF, Word, TXT ou LRC (karaoké).',
  },
  {
    icon: BookOpen,
    title: 'Votre bibliothèque',
    description: 'Favoris, playlists et historique pour retrouver vos chants.',
  },
] as const

export default async function HomePage() {
  const data = await loadHomeData()
  const totaux = data?.totaux ?? { chansons: 0, artistes: 0, albums: 0 }
  const isCatalogEmpty = data !== null && totaux.chansons + totaux.artistes + totaux.albums === 0

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div
            className="absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full opacity-30 dark:opacity-20 blur-2xl"
            style={{ background: 'radial-gradient(circle, #40E0D0, transparent 70%)' }}
          />
          <div
            className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full opacity-20 dark:opacity-15 blur-2xl"
            style={{ background: 'radial-gradient(circle, #F59E0B, transparent 70%)' }}
          />
        </div>

        <div className="container mx-auto px-4 pt-12 pb-10 sm:pt-16 lg:pt-24 lg:pb-16 text-center relative">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 sm:mb-8 text-sm font-medium theme-text-accent border border-teal-600/20 bg-teal-600/5">
            <Sparkles size={14} aria-hidden="true" />
            Gospel béninois — Paroles &amp; louange
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-5 leading-tight theme-text tracking-tight">
            Joe<span className="theme-text-accent">Lyrics</span>
          </h1>

          <p className="text-lg lg:text-2xl mb-3 font-light theme-text-muted">
            Au commencement était la Parole
          </p>
          <p className="text-base mb-8 sm:mb-10 max-w-xl mx-auto theme-text-faint">
            Découvrez, chantez et téléchargez les paroles des plus beaux chants gospel béninois.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center max-w-sm sm:max-w-none mx-auto">
            <Link href="/chansons" className="btn-primary">
              <Music2 size={18} aria-hidden="true" />
              Explorer les chansons
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/artistes" className="btn-secondary">
              <Users size={18} aria-hidden="true" />
              Voir les artistes
            </Link>
          </div>
        </div>
      </section>

      {data === null && (
        <div role="alert" className="container mx-auto px-4 mb-8">
          <div className="theme-card p-5 flex items-start gap-3">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} aria-hidden="true" />
            <p className="theme-text-muted text-sm">
              Le catalogue est momentanément indisponible. Réessayez dans quelques instants.
            </p>
          </div>
        </div>
      )}

      {/* Chiffres réels du catalogue */}
      {data !== null && !isCatalogEmpty && (
        <section className="py-10 sm:py-12 border-y theme-divider" aria-label="Le catalogue en chiffres">
          <dl className="container mx-auto px-4 grid grid-cols-3 gap-4 text-center max-w-3xl">
            {[
              { label: 'Chansons', value: totaux.chansons, icon: Music2 },
              { label: 'Artistes', value: totaux.artistes, icon: Users },
              { label: 'Albums', value: totaux.albums, icon: Disc3 },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex flex-col-reverse items-center gap-2">
                <dt className="theme-text-muted text-sm font-medium">{label}</dt>
                <dd className="text-3xl sm:text-4xl lg:text-5xl font-bold theme-text font-montserrat">
                  <NumberTicker value={value} />
                </dd>
                <Icon size={26} className="theme-text-accent" aria-hidden="true" />
              </div>
            ))}
          </dl>
        </section>
      )}

      {isCatalogEmpty && (
        <section className="container mx-auto px-4 py-12 text-center">
          <Music2 size={40} className="mx-auto mb-3 theme-text-faint" aria-hidden="true" />
          <p className="theme-text-muted">Le catalogue est en cours de constitution. Revenez bientôt !</p>
        </section>
      )}

      {data && data.chansons.length > 0 && <PopularSongs chansons={data.chansons} />}
      {data && data.artistes.length > 0 && <FeaturedArtists artistes={data.artistes} />}
      {data && data.albums.length > 0 && <RecentAlbums albums={data.albums} />}

      {/* Ce que propose le site */}
      <section className="container mx-auto px-4 py-12 lg:py-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 lg:mb-12 theme-text">
          Explorez la louange
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="theme-card card-lift p-6 lg:p-8 text-center">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-teal-500/10 border border-teal-500/20">
                <Icon size={26} className="theme-text-accent" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold mb-2 theme-text">{title}</h3>
              <p className="text-sm leading-relaxed theme-text-muted">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {totaux.albums > 0 && (
        <section className="container mx-auto px-4 pb-16 lg:pb-24">
          <div className="glass-card p-8 sm:p-12 text-center bg-gradient-to-br from-teal-400/10 to-amber-400/10">
            <Disc3 size={40} className="mx-auto mb-4 theme-text-accent" aria-hidden="true" />
            <h2 className="text-2xl font-bold mb-3 theme-text">Prêt à chanter ?</h2>
            <p className="mb-6 text-sm theme-text-muted">Parcourez notre catalogue d&apos;albums gospel béninois.</p>
            <Link href="/albums" className="btn-primary">
              <Disc3 size={18} aria-hidden="true" />
              Voir les albums
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

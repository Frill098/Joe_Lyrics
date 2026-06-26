import Link from 'next/link'
import { Music2, Users, Disc3, ArrowRight, Sparkles, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import PopularSongs from '@/components/home/PopularSongs'
import FeaturedArtists from '@/components/home/FeaturedArtists'
import RecentAlbums from '@/components/home/RecentAlbums'
import { NumberTicker } from '@/components/magicui/number-ticker'

// Fonction pour récupérer les données depuis l'API
async function getHomeData() {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  
  try {
    const [chansonsRes, artistesRes, albumsRes, statsRes] = await Promise.all([
      fetch(`${baseUrl}/api/chansons?limit=8`, { 
        next: { revalidate: 3600 } 
      }),
      fetch(`${baseUrl}/api/artistes?limit=6`, { 
        next: { revalidate: 3600 } 
      }),
      fetch(`${baseUrl}/api/albums?limit=6`, { 
        next: { revalidate: 3600 } 
      }),
      fetch(`${baseUrl}/api/stats?type=global`, { 
        next: { revalidate: 3600 } 
      }),
    ])

    const chansonsData = chansonsRes.ok ? await chansonsRes.json() : { data: [] }
    const artistesData = artistesRes.ok ? await artistesRes.json() : { data: [] }
    const albumsData = albumsRes.ok ? await albumsRes.json() : { data: [] }
    const statsData = statsRes.ok ? await statsRes.json() : { data: { totaux: {} } }

    return {
      chansons: chansonsData.data || [],
      artistes: artistesData.data || [],
      albums: albumsData.data || [],
      stats: statsData.data?.totaux || {},
    }
  } catch (error) {
    console.error('Erreur lors du chargement des données:', error)
    return {
      chansons: [],
      artistes: [],
      albums: [],
      stats: {},
    }
  }
}

export default async function HomePage() {
  const { chansons, artistes, albums, stats } = await getHomeData()

  return (
    <main className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Fond décoratif */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-30 dark:opacity-20"
               style={{ background: 'radial-gradient(circle, #40E0D0, transparent)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-20 dark:opacity-15"
               style={{ background: 'radial-gradient(circle, #F59E0B, transparent)', transform: 'translate(-30%, 30%)' }} />
        </div>

        <div className="container mx-auto px-4 py-10 sm:py-16 md:py-24 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm font-medium"
               style={{ 
                 background: 'rgba(13, 148, 136, 0.08)',
                 color: 'var(--primary-text)',
                 border: '1px solid rgba(13, 148, 136, 0.2)'
               }}>
            <Sparkles size={14} />
            Gospel Béninois — Paroles & Louange
          </div>

          {/* Titre principal */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-6 leading-tight theme-text"
              style={{ fontFamily: 'Montserrat' }}>
            Joe
            <span className="theme-text-accent">Lyrics</span>
          </h1>

          <p className="text-lg md:text-xl lg:text-2xl mb-4 font-light theme-text-muted">
            Au commencement était la Parole
          </p>
          <p className="text-base mb-10 max-w-xl mx-auto theme-text-faint">
            Découvrez et chantez les paroles des plus beaux chants gospel béninois
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/chansons">
              <Button variant="default" size="lg">
                <Music2 size={18} />
                Explorer les Chansons
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/artistes">
              <Button variant="outline" size="lg">
                <Users size={18} />
                Voir les Artistes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Section Stats */}
      <section className="py-16 border-y theme-divider">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center max-w-3xl mx-auto">
            {[
              { label: 'Chansons', value: stats.chansons || 0, icon: Music2, color: '#40E0D0' },
              { label: 'Artistes', value: stats.artistes || 0, icon: Users, color: '#F59E0B' },
              { label: 'Albums', value: stats.albums || 0, icon: Disc3, color: '#F97316' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex flex-col items-center gap-3">
                <Icon size={32} style={{ color }} />
                <NumberTicker
                  value={value}
                  className="text-3xl sm:text-4xl md:text-5xl font-bold theme-text"
                  style={{ fontFamily: 'Montserrat' }}
                />
                <p className="theme-text-muted text-sm font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chansons Populaires */}
      {chansons.length > 0 && (
        <PopularSongs chansons={chansons} />
      )}

      {/* Artistes à la Une */}
      {artistes.length > 0 && (
        <FeaturedArtists artistes={artistes} />
      )}

      {/* Albums Récents */}
      {albums.length > 0 && (
        <RecentAlbums albums={albums} />
      )}

      {/* Section features */}
      <section className="container mx-auto px-4 py-10 md:py-20">
        <h2 className="text-3xl font-bold text-center mb-12 theme-text"
            style={{ fontFamily: 'Montserrat' }}>
          Explorez la Louange
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Music2,
              title: 'Paroles Synchronisées',
              description: 'Suivez les paroles en temps réel pendant la lecture de la chanson',
              color: '#40E0D0',
              bg: 'rgba(64,224,208,0.12)',
            },
            {
              icon: Users,
              title: 'Artistes Gospel',
              description: 'Découvrez les voix inspirantes du gospel béninois',
              color: '#F59E0B',
              bg: 'rgba(245,158,11,0.12)',
            },
            {
              icon: BookOpen,
              title: 'Téléchargement',
              description: 'Téléchargez les paroles en LRC, TXT ou JSON pour votre usage',
              color: '#F97316',
              bg: 'rgba(249,115,22,0.12)',
            },
          ].map(({ icon: Icon, title, description, color, bg }) => (
            <div key={title} className="glass-card p-8 text-center group hover:scale-[1.02] transition-transform duration-300 cursor-default">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-transform duration-300 group-hover:scale-110"
                   style={{ background: bg, border: `1px solid ${color}40` }}>
                <Icon size={26} style={{ color }} />
              </div>
              <h3 className="text-lg font-bold mb-3 theme-text" style={{ fontFamily: 'Montserrat' }}>
                {title}
              </h3>
              <p className="text-sm leading-relaxed theme-text-muted">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="container mx-auto px-4 pb-24">
        <div className="glass-card p-12 text-center"
             style={{ background: 'linear-gradient(135deg, rgba(64,224,208,0.1), rgba(245,158,11,0.08))' }}>
          <Disc3 size={40} className="mx-auto mb-4" style={{ color: '#40E0D0' }} />
          <h2 className="text-2xl font-bold mb-3 theme-text" style={{ fontFamily: 'Montserrat' }}>
            Prêt à chanter ?
          </h2>
          <p className="mb-6 text-sm theme-text-muted">
            Parcourez notre catalogue d'albums gospel béninois
          </p>
          <Link href="/albums">
            <Button variant="default" size="lg">
              <Disc3 size={18} />
              Voir les Albums
            </Button>
          </Link>
        </div>
      </section>
    </main>
  )
}

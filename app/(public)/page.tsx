import Link from 'next/link'
import { Music2, Users, Disc3, ArrowRight, Sparkles, BookOpen } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function HomePage() {
  return (
    <main className="min-h-screen" style={{ background: '#F0F8FF' }}>
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Fond décoratif */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10"
               style={{ background: 'radial-gradient(circle, #40E0D0, transparent)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-10"
               style={{ background: 'radial-gradient(circle, #000080, transparent)', transform: 'translate(-30%, 30%)' }} />
        </div>

        <div className="container mx-auto px-4 py-24 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm font-medium"
               style={{ background: 'rgba(64,224,208,0.12)', color: '#40E0D0', border: '1px solid rgba(64,224,208,0.25)' }}>
            <Sparkles size={14} />
            Gospel Béninois — Paroles & Louange
          </div>

          {/* Titre principal */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
              style={{ fontFamily: 'Montserrat', color: '#000080' }}>
            Joe
            <span style={{ color: '#40E0D0' }}>Lyrics</span>
          </h1>

          <p className="text-xl md:text-2xl mb-4 font-light" style={{ color: '#708090' }}>
            Au commencement était la Parole
          </p>
          <p className="text-base mb-10 max-w-xl mx-auto" style={{ color: '#708090' }}>
            Découvrez et chantez les paroles des plus beaux chants gospel béninois
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/chansons">
              <Button variant="primary" size="lg">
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

      {/* Section features */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12"
            style={{ fontFamily: 'Montserrat', color: '#000080' }}>
          Explorez la Louange
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Music2,
              title: 'Paroles Synchronisées',
              description: 'Suivez les paroles en temps réel pendant la lecture de la chanson',
              color: '#40E0D0',
              bg: 'rgba(64,224,208,0.08)',
            },
            {
              icon: Users,
              title: 'Artistes Gospel',
              description: 'Découvrez les voix inspirantes du gospel béninois',
              color: '#FFD700',
              bg: 'rgba(255,215,0,0.08)',
            },
            {
              icon: BookOpen,
              title: 'Téléchargement',
              description: 'Téléchargez les paroles en LRC, TXT ou JSON pour votre usage',
              color: '#FF7F50',
              bg: 'rgba(255,127,80,0.08)',
            },
          ].map(({ icon: Icon, title, description, color, bg }) => (
            <div key={title} className="glass-card p-8 text-center group hover:scale-[1.02] transition-transform duration-300 cursor-default">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-transform duration-300 group-hover:scale-110"
                   style={{ background: bg, border: `1px solid ${color}33` }}>
                <Icon size={26} style={{ color }} />
              </div>
              <h3 className="text-lg font-bold mb-3" style={{ fontFamily: 'Montserrat', color: '#000080' }}>
                {title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: '#708090' }}>
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="container mx-auto px-4 pb-24">
        <div className="glass-card p-12 text-center"
             style={{ background: 'linear-gradient(135deg, rgba(0,0,128,0.05), rgba(64,224,208,0.08))' }}>
          <Disc3 size={40} className="mx-auto mb-4" style={{ color: '#40E0D0' }} />
          <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Montserrat', color: '#000080' }}>
            Prêt à chanter ?
          </h2>
          <p className="mb-6 text-sm" style={{ color: '#708090' }}>
            Parcourez notre catalogue d'albums gospel béninois
          </p>
          <Link href="/albums">
            <Button variant="gold" size="lg">
              <Disc3 size={18} />
              Voir les Albums
            </Button>
          </Link>
        </div>
      </section>
    </main>
  )
}

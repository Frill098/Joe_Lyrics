import Link from 'next/link'
import { Newspaper } from 'lucide-react'
import { Article } from '@/types'

interface NewsSectionProps {
  articles: Article[]
}

export default function NewsSection({ articles }: NewsSectionProps) {
  return (
    <section className="py-12" style={{ backgroundColor: 'var(--bg-surface)' }}>
      <div className="container mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 theme-text" style={{ fontFamily: 'Montserrat' }}>
          Actualités Gospel
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {articles.map(article => (
            <Link
              key={article.id_article}
              href={`/actualites/${article.slug}`}
              className="group theme-card overflow-hidden hover:scale-[1.01] transition-transform"
            >
              <div className="aspect-video relative"
                   style={{ background: 'linear-gradient(135deg, var(--bg-surface-2), var(--bg-card))' }}>
                <div className="w-full h-full flex items-center justify-center">
                  <Newspaper className="w-16 h-16 theme-text-faint opacity-40" />
                </div>
              </div>

              <div className="p-4">
                <h3 className="text-base font-bold theme-text mb-2 group-hover:text-[var(--primary-text)] transition line-clamp-2">
                  {article.titre}
                </h3>
                <p className="text-xs theme-text-faint mb-2">
                  {new Date(article.date_publication).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
                <p className="text-sm theme-text-muted line-clamp-3">
                  {article.contenu.substring(0, 150)}…
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link
            href="/actualites"
            className="inline-block text-white px-6 py-3 rounded-full font-semibold transition hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}
          >
            Voir toutes les actualités
          </Link>
        </div>
      </div>
    </section>
  )
}

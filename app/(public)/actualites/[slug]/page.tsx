import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Newspaper, ArrowLeft } from 'lucide-react'
import ImageWithFallback from '@/components/shared/ImageWithFallback'

async function getArticle(slug: string) {
  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/articles/${slug}`, {
    next: { revalidate: 3600 }
  })
  if (!res.ok) return null
  const data = await res.json()
  return data.data
}

// Génération des métadonnées SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticle(slug)

  if (!article) {
    return {
      title: 'Article non trouvé | JoeLyrics',
      description: 'Cet article n\'existe pas ou a été supprimé.'
    }
  }

  const title = `${article.titre} | Actualités | JoeLyrics`
  const description = article.contenu
    ? article.contenu.substring(0, 155).replace(/<[^>]*>/g, '') + '...'
    : `Découvrez l'article "${article.titre}" sur JoeLyrics.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: article.date_publication,
      authors: [article.utilisateur?.nom || 'Rédaction JoeLyrics'],
      images: article.image_url ? [article.image_url] : [],
      siteName: 'JoeLyrics'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: article.image_url ? [article.image_url] : []
    },
    keywords: [
      article.titre,
      'actualités',
      'gospel',
      'bénin',
      'musique',
      'JoeLyrics'
    ]
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticle(slug)
  
  if (!article) {
    notFound()
  }

  return (
    <div className="min-h-screen py-12" style={{ backgroundColor: 'var(--bg-page)' }}>
      <div className="max-w-3xl mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="text-sm theme-text-muted mb-8">
          <Link href="/" className="theme-text-accent hover:opacity-80 transition">Accueil</Link>
          {' → '}
          <Link href="/actualites" className="theme-text-accent hover:opacity-80 transition">Actualités</Link>
          {' → '}
          <span className="theme-text">{article.titre}</span>
        </nav>

        {/* Header article */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold theme-text mb-4" style={{ fontFamily: 'Montserrat' }}>
            {article.titre}
          </h1>
          <div className="flex items-center gap-3 text-sm theme-text-muted">
            <span>
              {new Date(article.date_publication).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
            <span>•</span>
            <span>Par {article.utilisateur?.nom || 'Rédaction'}</span>
          </div>
        </div>

        {/* Image de l'article */}
        <div className="aspect-video rounded-xl mb-8 overflow-hidden">
          <ImageWithFallback
            src={article.image_url}
            alt={article.titre}
            type="article"
            className="w-full h-full object-cover"
            iconSize={64}
          />
        </div>

        {/* Contenu */}
        <div className="prose prose-lg max-w-none">
          {article.contenu.split('\n').map((para: string, i: number) => (
            para.trim() && (
              <p key={i} className="theme-text-muted leading-relaxed mb-4">
                {para}
              </p>
            )
          ))}
        </div>

        {/* Retour */}
        <div className="mt-12 pt-8 theme-divider border-t">
          <Link 
            href="/actualites" 
            className="inline-flex items-center gap-2 theme-text-accent hover:opacity-80 transition"
          >
            <ArrowLeft size={16} />
            Retour aux actualités
          </Link>
        </div>
      </div>
    </div>
  )
}

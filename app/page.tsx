import HeroSection from '@/components/home/HeroSection'
import FeaturedArtists from '@/components/home/FeaturedArtists'
import PopularSongs from '@/components/home/PopularSongs'
import RecentAlbums from '@/components/home/RecentAlbums'
import KeyFeatures from '@/components/home/KeyFeatures'
import NewsSection from '@/components/home/NewsSection'

async function getFeaturedArtistes() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/artistes?limit=3`, {
      cache: 'no-store'
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching artistes:', error)
    return []
  }
}

async function getPopularChansons() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/chansons?limit=4`, {
      cache: 'no-store'
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching chansons:', error)
    return []
  }
}

async function getRecentAlbums() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/albums?limit=6`, {
      cache: 'no-store'
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching albums:', error)
    return []
  }
}

async function getLatestArticles() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/articles?limit=2`, {
      cache: 'no-store'
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.data || []
  } catch (error) {
    console.error('Error fetching articles:', error)
    return []
  }
}

export default async function HomePage() {
  const [artistes, chansons, albums, articles] = await Promise.all([
    getFeaturedArtistes(),
    getPopularChansons(),
    getRecentAlbums(),
    getLatestArticles()
  ])

  return (
    <main className="min-h-screen">
      <HeroSection />
      {artistes.length > 0 && <FeaturedArtists artistes={artistes} />}
      {chansons.length > 0 && <PopularSongs chansons={chansons} />}
      {albums.length > 0 && <RecentAlbums albums={albums} />}
      <KeyFeatures />
      {articles.length > 0 && <NewsSection articles={articles} />}
    </main>
  )
}

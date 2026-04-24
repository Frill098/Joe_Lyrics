'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Users, Disc3, Music2, FileText, Volume2, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import ArtistesTab from '@/components/admin/ArtistesTab'
import AlbumsTab from '@/components/admin/AlbumsTab'
import ChansonsTab from '@/components/admin/ChansonsTab'

type TabType = 'dashboard' | 'artistes' | 'albums' | 'chansons' | 'lyrics' | 'audio'

interface Stats {
  artistes: number
  albums: number
  chansons: number
  audios: number
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState<Stats>({
    artistes: 0,
    albums: 0,
    chansons: 0,
    audios: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    } else if (status === 'authenticated') {
      // Vérifier si l'utilisateur est admin
      if (session?.user?.role !== 'admin') {
        router.push('/dashboard')
        return
      }
      fetchStats()
    }
  }, [status, router, session])

  const fetchStats = async () => {
    try {
      const [artistesRes, albumsRes, chansonsRes] = await Promise.all([
        fetch('/api/artistes'),
        fetch('/api/albums'),
        fetch('/api/chansons')
      ])

      const [artistesData, albumsData, chansonsData] = await Promise.all([
        artistesRes.json(),
        albumsRes.json(),
        chansonsRes.json()
      ])

      setStats({
        artistes: artistesData.data?.length || 0,
        albums: albumsData.data?.length || 0,
        chansons: chansonsData.data?.length || 0,
        audios: 560 // TODO: Récupérer depuis API
      })
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-page)' }}>
        <p className="theme-text-muted">Chargement...</p>
      </div>
    )
  }

  const menuItems = [
    { id: 'dashboard' as TabType, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'artistes' as TabType, label: 'Artistes', icon: Users },
    { id: 'albums' as TabType, label: 'Albums', icon: Disc3 },
    { id: 'chansons' as TabType, label: 'Chansons', icon: Music2 },
    { id: 'lyrics' as TabType, label: 'Paroles', icon: FileText },
    { id: 'audio' as TabType, label: 'Audio', icon: Volume2 },
  ]

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Header */}
      <header className="theme-header sticky top-0 z-40">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden theme-text hover:text-[var(--primary-text)]"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                <Music2 size={20} className="text-white" />
              </div>
              <span className="text-xl font-bold theme-text">JoeLyrics Admin</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm theme-text-muted hidden sm:block">
              {session?.user?.name || session?.user?.email}
            </span>
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-64 theme-card theme-divider border-r
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          mt-[73px] lg:mt-0
        `}>
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id)
                    setSidebarOpen(false)
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                    ${activeTab === item.id
                      ? 'text-white'
                      : 'theme-text-muted theme-hover'
                    }
                  `}
                  style={activeTab === item.id ? { background: 'linear-gradient(135deg, #40E0D0, #0D9488)' } : {}}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Overlay pour mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8">
          {activeTab === 'dashboard' && <DashboardTab stats={stats} />}
          {activeTab === 'artistes' && <ArtistesTab />}
          {activeTab === 'albums' && <AlbumsTab />}
          {activeTab === 'chansons' && <ChansonsTab />}
          {activeTab === 'lyrics' && <LyricsTab />}
          {activeTab === 'audio' && <AudioTab />}
        </main>
      </div>
    </div>
  )
}

// Dashboard Tab
function DashboardTab({ stats }: { stats: Stats }) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 theme-text">Tableau de Bord Administratif</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <Users size={24} className="text-blue-500" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Artistes enregistrés</p>
              <p className="text-3xl font-bold theme-text">{stats.artistes.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+12 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
              <Disc3 size={24} className="text-purple-500" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Albums publiés</p>
              <p className="text-3xl font-bold theme-text">{stats.albums.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+15 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(13, 148, 136, 0.15)', border: '1px solid rgba(13, 148, 136, 0.3)' }}>
              <Music2 size={24} className="theme-text-accent" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Paroles synchronisées</p>
              <p className="text-3xl font-bold theme-text">{stats.chansons.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+45 depuis la semaine dernière</p>
            </div>
          </div>
        </div>

        <div className="theme-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                 style={{ backgroundColor: 'rgba(249, 115, 22, 0.15)', border: '1px solid rgba(249, 115, 22, 0.3)' }}>
              <Volume2 size={24} className="text-orange-500" />
            </div>
            <div>
              <p className="theme-text-muted text-sm">Audios téléchargés</p>
              <p className="text-3xl font-bold theme-text">{stats.audios.toLocaleString()}</p>
              <p className="text-xs theme-text-faint">+10 depuis la semaine dernière</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Lyrics Tab
function LyricsTab() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 theme-text">Gestion des Paroles</h1>
      <div className="theme-card p-6">
        <p className="theme-text-muted">Section paroles à implémenter...</p>
      </div>
    </div>
  )
}

// Audio Tab
function AudioTab() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 theme-text">Gestion des Téléchargements Audio</h1>
      <div className="theme-card p-6">
        <p className="theme-text-muted">Section audio à implémenter...</p>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import {
  Users, Disc3, Music2, LayoutDashboard, Calendar, Newspaper, Users2, BarChart2, History, Settings,
  FileText, Headphones, MessageCircle, UserPlus, Loader2, AlertTriangle,
} from 'lucide-react'
import ArtistesTab from '@/components/admin/ArtistesTab'
import AlbumsTab from '@/components/admin/AlbumsTab'
import ChansonsTab from '@/components/admin/ChansonsTab'
import UtilisateursTab from '@/components/admin/UtilisateursTab'
import EvenementsTab from '@/components/admin/EvenementsTab'
import ArticlesTab from '@/components/admin/ArticlesTab'
import HistoriqueTab from '@/components/admin/HistoriqueTab'
import ParametresTab from '@/components/admin/ParametresTab'
import { Skeleton } from '@/components/ui/skeleton'

// PERF-05 : recharts ne sert qu'ici. Chargé à l'ouverture de l'onglet Statistiques,
// il n'alourdit plus la page admin pour les neuf autres onglets.
const StatsTab = dynamic(() => import('@/components/admin/StatsTab'), {
  loading: () => <Skeleton className="h-64 w-full" />,
})

type TabType = 'dashboard' | 'artistes' | 'albums' | 'chansons' | 'evenements' | 'articles' | 'utilisateurs' | 'stats' | 'historique' | 'parametres'

const MENU: { id: TabType; label: string; icon: typeof Users }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'artistes', label: 'Artistes', icon: Users },
  { id: 'albums', label: 'Albums', icon: Disc3 },
  { id: 'chansons', label: 'Chansons & paroles', icon: Music2 },
  { id: 'evenements', label: 'Événements', icon: Calendar },
  { id: 'articles', label: 'Articles', icon: Newspaper },
  { id: 'utilisateurs', label: 'Utilisateurs', icon: Users2 },
  { id: 'stats', label: 'Statistiques', icon: BarChart2 },
  { id: 'historique', label: 'Historique', icon: History },
  { id: 'parametres', label: 'Paramètres', icon: Settings },
]

const TAB_CONTENT: Record<Exclude<TabType, 'dashboard'>, () => React.ReactElement> = {
  artistes: () => <ArtistesTab />,
  albums: () => <AlbumsTab />,
  chansons: () => <ChansonsTab />,
  evenements: () => <EvenementsTab />,
  articles: () => <ArticlesTab />,
  utilisateurs: () => <UtilisateursTab />,
  stats: () => <StatsTab />,
  historique: () => <HistoriqueTab />,
  parametres: () => <ParametresTab />,
}

export default function AdminPage() {
  // L'accès est vérifié côté serveur (middleware + layout admin)
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')

  return (
    <div className="flex">
      <aside className="w-64 theme-card !rounded-none theme-divider border-r fixed left-0 top-[73px] bottom-0 overflow-y-auto hidden lg:block z-30">
        <nav className="p-4 space-y-1" aria-label="Sections de l'administration">
          {MENU.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === id ? 'bg-accent text-accent-contrast shadow-sm' : 'theme-text-muted theme-hover'
              }`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0 p-4 lg:p-8 lg:ml-64">
        {/* Onglets mobile / tablette */}
        <nav className="lg:hidden -mx-4 px-4 mb-6 overflow-x-auto scrollbar-hide" aria-label="Sections de l'administration">
          <div className="flex gap-2 pb-1">
            {MENU.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={activeTab === id ? 'page' : undefined}
                className="chip"
                data-active={activeTab === id}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </nav>

        <div key={activeTab} className="page-enter">
          {activeTab === 'dashboard' ? <DashboardTab onNavigate={setActiveTab} /> : TAB_CONTENT[activeTab]()}
        </div>
      </div>
    </div>
  )
}

interface GlobalStats {
  totaux: { artistes: number; albums: number; chansons: number; utilisateurs: number; ecoutes: number; commentaires: number }
  metriquesAvancees: { utilisateursActifs30j: number; inscriptionsRecentes30j: number; chansonsAvecLyrics: number; ratioLyrics: number }
}

function DashboardTab({ onNavigate }: { onNavigate: (tab: TabType) => void }) {
  const [stats, setStats] = useState<GlobalStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const res = await fetch('/api/stats?type=global')
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Statistiques indisponibles')
      setStats(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Statistiques indisponibles')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (error) {
    return (
      <div role="alert" className="theme-card p-8 text-center">
        <AlertTriangle className="mx-auto mb-3 text-warning" size={28} aria-hidden="true" />
        <p className="theme-text mb-4">{error}</p>
        <button type="button" onClick={load} className="btn-secondary">Réessayer</button>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex justify-center py-20" role="status">
        <Loader2 className="animate-spin theme-text-accent" size={32} aria-hidden="true" />
        <span className="sr-only">Chargement des statistiques…</span>
      </div>
    )
  }

  const { totaux, metriquesAvancees: m } = stats
  const cards = [
    { label: 'Artistes', value: totaux.artistes, icon: Users, tab: 'artistes' as TabType },
    { label: 'Albums', value: totaux.albums, icon: Disc3, tab: 'albums' as TabType },
    { label: 'Chansons', value: totaux.chansons, icon: Music2, tab: 'chansons' as TabType },
    {
      label: 'Chansons avec paroles',
      value: m.chansonsAvecLyrics,
      icon: FileText,
      tab: 'chansons' as TabType,
      detail: `${m.ratioLyrics} % du catalogue`,
    },
    {
      label: 'Utilisateurs',
      value: totaux.utilisateurs,
      icon: Users2,
      tab: 'utilisateurs' as TabType,
      detail: `${m.utilisateursActifs30j} actifs sur 30 jours`,
    },
    { label: 'Inscriptions (30 j)', value: m.inscriptionsRecentes30j, icon: UserPlus, tab: 'utilisateurs' as TabType },
    { label: 'Écoutes', value: totaux.ecoutes, icon: Headphones, tab: 'stats' as TabType },
    { label: 'Commentaires', value: totaux.commentaires, icon: MessageCircle, tab: 'stats' as TabType },
  ]

  return (
    <div>
      <h1 className="text-2xl lg:text-3xl font-bold mb-2 theme-text">Tableau de bord</h1>
      <p className="theme-text-muted mb-6 lg:mb-8">Chiffres en temps réel issus de la base de données.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map(({ label, value, icon: Icon, tab, detail }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(tab)}
            className="theme-card card-lift p-4 sm:p-5 text-left"
          >
            <span className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-accent/10 text-accent-ink">
              <Icon size={20} aria-hidden="true" />
            </span>
            <span className="block text-2xl sm:text-3xl font-bold theme-text">{value.toLocaleString('fr-FR')}</span>
            <span className="block text-sm theme-text-muted">{label}</span>
            {detail && <span className="block text-xs theme-text-faint mt-1">{detail}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

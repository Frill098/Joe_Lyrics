'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/lib/toast'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import {
  TrendingUp, Users, Music, Disc, MessageSquare, Eye,
  Calendar, Award, Heart, Download, RefreshCw
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/skeleton'

interface GlobalStats {
  totaux: {
    artistes: number
    albums: number
    chansons: number
    utilisateurs: number
    ecoutes: number
    commentaires: number
  }
  metriquesAvancees?: {
    utilisateursActifs30j: number
    inscriptionsRecentes30j: number
    chansonsAvecLyrics: number
    ratioLyrics: number
    ecoutesParJour: Array<{
      date: string
      count: number
    }>
  }
  topChansons: Array<{
    id_chanson: number
    titre: string
    slug: string
    artiste: {
      nom: string
      slug: string
    }
    _count: {
      ecoutes: number
    }
  }>
  topArtistes: Array<{
    id_artiste: number
    nom: string
    slug: string
    _count: {
      abonnements: number
    }
  }>
  catalogue?: {
    singles: number
    albumTracks: number
  }
}

const COLORS = ['#40E0D0', '#0D9488', '#14B8A6', '#2DD4BF', '#5EEAD4', '#99F6E4', '#CCFBF1', '#F0FDFA']

export default function StatsTab() {
  const toast = useToast()
  const [stats, setStats] = useState<GlobalStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/stats?type=global')
      if (response.ok) {
        const data = await response.json()
        setStats(data.data)
        toast.success('Statistiques actualisées')
      } else {
        toast.error('Erreur lors du chargement des statistiques')
      }
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des statistiques')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="theme-text-muted">Aucune statistique disponible</p>
      </div>
    )
  }

  // Préparer les données pour les graphiques
  const contentData = [
    { name: 'Artistes', value: stats.totaux.artistes, color: '#40E0D0' },
    { name: 'Albums', value: stats.totaux.albums, color: '#0D9488' },
    { name: 'Chansons', value: stats.totaux.chansons, color: '#14B8A6' },
  ]

  const engagementData = [
    { name: 'Utilisateurs', value: stats.totaux.utilisateurs, color: '#2DD4BF' },
    { name: 'Écoutes', value: stats.totaux.ecoutes, color: '#5EEAD4' },
    { name: 'Commentaires', value: stats.totaux.commentaires, color: '#99F6E4' },
  ]

  const topChansonsData = stats.topChansons.slice(0, 8).map(c => ({
    name: c.titre.length > 20 ? c.titre.substring(0, 20) + '...' : c.titre,
    ecoutes: c._count.ecoutes,
    artiste: c.artiste.nom
  }))

  const topArtistesData = stats.topArtistes.slice(0, 8).map(a => ({
    name: a.nom.length > 15 ? a.nom.substring(0, 15) + '...' : a.nom,
    abonnes: a._count.abonnements
  }))

  // Formater les données d'écoutes par jour
  const ecoutesParJourData = stats.metriquesAvancees?.ecoutesParJour.map(e => ({
    date: new Date(e.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }),
    ecoutes: e.count
  })) || []

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold theme-text">Statistiques Avancées</h1>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="px-4 py-2 rounded-lg theme-card theme-hover text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard
          icon={Users}
          label="Artistes"
          value={stats.totaux.artistes}
          color="blue"
        />
        <StatCard
          icon={Disc}
          label="Albums"
          value={stats.totaux.albums}
          color="purple"
        />
        <StatCard
          icon={Music}
          label="Chansons"
          value={stats.totaux.chansons}
          color="teal"
        />
        <StatCard
          icon={Users}
          label="Utilisateurs"
          value={stats.totaux.utilisateurs}
          color="green"
        />
        <StatCard
          icon={Eye}
          label="Écoutes"
          value={stats.totaux.ecoutes}
          color="orange"
        />
        <StatCard
          icon={MessageSquare}
          label="Commentaires"
          value={stats.totaux.commentaires}
          color="pink"
        />
      </div>

      {/* Advanced Metrics Cards */}
      {stats.metriquesAvancees && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Utilisateurs actifs */}
          <Card>
            <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22C55E40' }}
              >
                <Users size={24} style={{ color: '#22C55E' }} />
              </div>
              <div>
                <p className="text-sm theme-text-muted">Utilisateurs actifs</p>
                <p className="text-xs theme-text-faint">30 derniers jours</p>
              </div>
            </div>
            <p className="text-3xl font-bold theme-text mb-2">
              {stats.metriquesAvancees.utilisateursActifs30j.toLocaleString()}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className="theme-text-muted">sur</span>
              <span className="font-semibold theme-text">{stats.totaux.utilisateurs}</span>
              <span className="theme-text-muted">utilisateurs</span>
            </div>
            <div className="mt-3 text-xs theme-text-accent">
              {stats.totaux.utilisateurs > 0
                ? `${Math.round((stats.metriquesAvancees.utilisateursActifs30j / stats.totaux.utilisateurs) * 100)}% d'engagement`
                : "0% d'engagement"
              }
            </div>
            </CardContent>
          </Card>

          {/* Inscriptions récentes */}
          <Card>
            <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', border: '1px solid #3B82F640' }}
              >
                <Calendar size={24} style={{ color: '#3B82F6' }} />
              </div>
              <div>
                <p className="text-sm theme-text-muted">Inscriptions récentes</p>
                <p className="text-xs theme-text-faint">30 derniers jours</p>
              </div>
            </div>
            <p className="text-3xl font-bold theme-text mb-2">
              {stats.metriquesAvancees.inscriptionsRecentes30j.toLocaleString()}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className="theme-text-muted">nouveaux membres</span>
            </div>
            <div className="mt-3 text-xs theme-text-accent">
              {stats.metriquesAvancees.inscriptionsRecentes30j > 0
                ? `+${stats.metriquesAvancees.inscriptionsRecentes30j} ce mois`
                : 'Aucune inscription ce mois'
              }
            </div>
            </CardContent>
          </Card>

          {/* Chansons avec lyrics */}
          <Card>
            <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ 
                  backgroundColor: 'rgba(168, 85, 247, 0.15)',
                  border: '1px solid #A855F740'
                }}
              >
                <Music size={24} style={{ color: '#A855F7' }} />
              </div>
              <div>
                <p className="text-sm theme-text-muted">Chansons avec lyrics</p>
                <p className="text-xs theme-text-faint">Paroles synchronisées</p>
              </div>
            </div>
            <p className="text-3xl font-bold theme-text mb-2">
              {stats.metriquesAvancees.chansonsAvecLyrics.toLocaleString()}
            </p>
            <div className="flex items-center gap-2 text-sm mb-3">
              <span className="theme-text-muted">sur</span>
              <span className="font-semibold theme-text">{stats.totaux.chansons}</span>
              <span className="theme-text-muted">chansons</span>
            </div>
            {/* Barre de progression */}
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-2">
              <div 
                className="h-2.5 rounded-full transition-all duration-500"
                style={{ 
                  width: `${stats.metriquesAvancees.ratioLyrics}%`,
                  background: 'linear-gradient(90deg, #A855F7, #EC4899)'
                }}
              />
            </div>
            <div className="text-xs theme-text-accent text-right">
              {stats.metriquesAvancees.ratioLyrics}% complété
            </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Écoutes par jour (7 derniers jours) */}
      {stats.metriquesAvancees && ecoutesParJourData.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp size={20} className="theme-text-accent" />
              Écoutes par jour (7 derniers jours)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={ecoutesParJourData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--text-muted)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="var(--text-muted)"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '8px'
                }}
                formatter={(value: any) => [`${value} écoutes`, 'Écoutes']}
              />
              <Line 
                type="monotone" 
                dataKey="ecoutes" 
                stroke="#40E0D0" 
                strokeWidth={3}
                dot={{ fill: '#40E0D0', r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 text-center">
            <p className="text-sm theme-text-muted">
              Total sur 7 jours : <span className="font-bold theme-text">
                {ecoutesParJourData.reduce((sum, d) => sum + d.ecoutes, 0).toLocaleString()}
              </span> écoutes
            </p>
          </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Répartition du contenu */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Disc size={20} className="theme-text-accent" />Répartition du Contenu</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={contentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {contentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Engagement utilisateurs */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><TrendingUp size={20} className="theme-text-accent" />Engagement Utilisateurs</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-muted)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="var(--text-muted)"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {engagementData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Chansons */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Award size={20} className="theme-text-accent" />Top 10 Chansons les Plus Écoutées</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topChansonsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis 
                type="number" 
                stroke="var(--text-muted)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={150}
                stroke="var(--text-muted)"
                style={{ fontSize: '11px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '8px'
                }}
                formatter={(value: any, name: any, props: any) => [
                  `${value} écoutes`,
                  props.payload.artiste
                ]}
              />
              <Bar dataKey="ecoutes" fill="#40E0D0" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Artistes */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Heart size={20} className="theme-text-accent" />Top 5 Artistes les Plus Suivis</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topArtistesData.slice(0, 5)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis 
                type="number" 
                stroke="var(--text-muted)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={120}
                stroke="var(--text-muted)"
                style={{ fontSize: '11px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '8px'
                }}
                formatter={(value: any) => [`${value} abonnés`, 'Abonnés']}
              />
              <Bar dataKey="abonnes" fill="#F59E0B" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Répartition du catalogue */}
      {stats.catalogue && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Music size={20} className="theme-text-accent" />Répartition du Catalogue</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie 
                  data={[
                    { name: 'Singles', value: stats.catalogue.singles },
                    { name: "Titres d'album", value: stats.catalogue.albumTracks },
                  ]} 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={90} 
                  dataKey="value"
                  label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  <Cell fill="#40E0D0" />
                  <Cell fill="#F59E0B" />
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '8px'
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Liste détaillée Top Chansons */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Détails Top Chansons</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <div className="space-y-3">
            {stats.topChansons.slice(0, 10).map((chanson, index) => (
              <div 
                key={chanson.id_chanson}
                className="flex items-center gap-3 p-3 rounded-lg theme-hover"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white"
                     style={{ background: 'linear-gradient(135deg, #40E0D0, #0D9488)' }}>
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold theme-text truncate">{chanson.titre}</p>
                  <p className="text-sm theme-text-muted truncate">{chanson.artiste.nom}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold theme-text">{chanson._count.ecoutes.toLocaleString()}</p>
                  <p className="text-xs theme-text-faint">écoutes</p>
                </div>
              </div>
            ))}
          </div>
          </CardContent>
        </Card>

        {/* Liste détaillée Top Artistes */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Détails Top Artistes</CardTitle></CardHeader>
          <CardContent className="p-6 pt-0">
          <div className="space-y-3">
            {stats.topArtistes.slice(0, 10).map((artiste, index) => (
              <div 
                key={artiste.id_artiste}
                className="flex items-center gap-3 p-3 rounded-lg theme-hover"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white"
                     style={{ background: 'linear-gradient(135deg, #0D9488, #14B8A6)' }}>
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold theme-text truncate">{artiste.nom}</p>
                  <p className="text-sm theme-text-muted">Artiste</p>
                </div>
                <div className="text-right">
                  <p className="font-bold theme-text">{artiste._count.abonnements.toLocaleString()}</p>
                  <p className="text-xs theme-text-faint">abonnés</p>
                </div>
              </div>
            ))}
          </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Composant StatCard
interface StatCardProps {
  icon: React.ElementType
  label: string
  value: number
  color: 'blue' | 'purple' | 'teal' | 'green' | 'orange' | 'pink'
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  const colorClasses = {
    blue: 'rgba(59, 130, 246, 0.15)',
    purple: 'rgba(168, 85, 247, 0.15)',
    teal: 'rgba(13, 148, 136, 0.15)',
    green: 'rgba(34, 197, 94, 0.15)',
    orange: 'rgba(249, 115, 22, 0.15)',
    pink: 'rgba(236, 72, 153, 0.15)',
  }

  const iconColors = {
    blue: '#3B82F6',
    purple: '#A855F7',
    teal: '#0D9488',
    green: '#22C55E',
    orange: '#F97316',
    pink: '#EC4899',
  }

  return (
    <Card>
      <CardContent className="p-4">
      <div className="flex items-center gap-3 mb-2">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{
            backgroundColor: colorClasses[color],
            border: `1px solid ${iconColors[color]}40`
          }}
        >
          <Icon size={20} style={{ color: iconColors[color] }} />
        </div>
      </div>
      <p className="text-sm theme-text-muted mb-1">{label}</p>
      <p className="text-2xl font-bold theme-text">{value.toLocaleString()}</p>
      </CardContent>
    </Card>
  )
}

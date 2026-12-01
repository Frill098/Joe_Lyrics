import Link from 'next/link'
import { Music2 } from 'lucide-react'

interface AuthShellProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

/**
 * Mise en page commune des pages d'authentification :
 * formulaire sur une carte thémée (clair / sombre) + panneau de marque sur grand écran.
 */
export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-2">
      <main id="contenu" className="flex flex-col justify-center px-4 sm:px-6 py-10 lg:px-12 pt-safe pb-safe">
        <div className="max-w-md mx-auto w-full page-enter">
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex flex-col items-center gap-3 group" aria-label="Retour à l'accueil JoeLyrics">
              <span className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg bg-gradient-to-br from-teal-400 to-teal-700 transition-transform group-hover:scale-105">
                <Music2 size={26} className="text-white" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold theme-text font-montserrat">
                Joe<span className="theme-text-accent">Lyrics</span>
              </span>
            </Link>
          </div>

          <div className="theme-card p-6 sm:p-8">
            <h1 className="text-2xl font-bold theme-text mb-1">{title}</h1>
            {subtitle && <p className="theme-text-muted text-sm mb-6">{subtitle}</p>}
            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm theme-text-muted">{footer}</div>}
        </div>
      </main>

      <aside
        className="hidden lg:flex flex-col items-center justify-center px-12 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #14B8A6 0%, #0F766E 55%, #134E4A 100%)' }}
        aria-hidden="true"
      >
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-amber-300/20 blur-2xl" />
        <Music2 size={56} className="mb-6 relative" />
        <p className="text-3xl font-bold mb-3 text-center font-montserrat relative">JoeLyrics</p>
        <p className="text-lg text-center text-white/90 italic relative">« Au commencement était la Parole »</p>
        <p className="mt-4 text-center text-white/80 max-w-sm relative">
          Les paroles des chants gospel béninois, synchronisées et téléchargeables.
        </p>
      </aside>
    </div>
  )
}

/** Champ de formulaire étiqueté, accessible */
export function AuthField({
  id,
  label,
  hint,
  children,
}: {
  id: string
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium theme-text mb-1.5">
        {label}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs theme-text-muted">{hint}</p>}
    </div>
  )
}

/** Message d'alerte (erreur / succès) annoncé aux lecteurs d'écran */
export function AuthAlert({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  const styles =
    tone === 'error'
      ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`border px-4 py-3 rounded-xl text-sm ${styles}`}>
      {children}
    </div>
  )
}

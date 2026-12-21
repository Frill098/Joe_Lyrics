'use client'

import { useState } from 'react'
import { Download, FileText, FileType2, FileAudio, File as FileIcon, Loader2, Check } from 'lucide-react'
import { useToast } from '@/lib/toast'

type Format = 'pdf' | 'docx' | 'txt' | 'lrc'

interface LyricsDownloaderProps {
  chansonId: number
  /** Le format LRC (karaoké) n'est proposé que si les paroles sont synchronisées */
  hasTimestamps: boolean
}

const FORMATS: { id: Format; label: string; hint: string; icon: typeof FileText }[] = [
  { id: 'pdf', label: 'PDF', hint: 'À imprimer ou partager', icon: FileIcon },
  { id: 'docx', label: 'Word', hint: 'Modifiable (.docx)', icon: FileType2 },
  { id: 'txt', label: 'Texte', hint: 'Texte brut (.txt)', icon: FileText },
  { id: 'lrc', label: 'Karaoké', hint: 'Synchronisé (.lrc)', icon: FileAudio },
]

/** Nom de fichier proposé par le serveur (Content-Disposition) */
function fileNameFrom(response: Response, fallback: string): string {
  const header = response.headers.get('content-disposition') ?? ''
  const match = header.match(/filename="([^"]+)"/)
  return match?.[1] ?? fallback
}

export default function LyricsDownloader({ chansonId, hasTimestamps }: LyricsDownloaderProps) {
  const toast = useToast()
  const [pending, setPending] = useState<Format | null>(null)
  const [done, setDone] = useState<Format | null>(null)

  const formats = FORMATS.filter(f => f.id !== 'lrc' || hasTimestamps)

  const handleDownload = async (format: Format) => {
    setPending(format)
    setDone(null)
    try {
      const response = await fetch(`/api/lyrics/download/${chansonId}?format=${format}`)
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || 'Le téléchargement a échoué')
      }

      const blob = await response.blob()
      if (blob.size === 0) throw new Error('Le fichier reçu est vide')

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileNameFrom(response, `paroles.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      setDone(format)
      window.setTimeout(() => setDone(current => (current === format ? null : current)), 2500)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Le téléchargement a échoué')
    } finally {
      setPending(null)
    }
  }

  return (
    <section className="theme-card p-5 sm:p-6" aria-labelledby="lyrics-download-title">
      <div className="flex items-center gap-2 mb-1">
        <Download size={20} className="theme-text-accent" aria-hidden="true" />
        <h3 id="lyrics-download-title" className="text-lg font-bold theme-text">
          Télécharger les paroles
        </h3>
      </div>
      <p className="text-sm theme-text-muted mb-4">Choisissez un format.</p>

      <div className="grid grid-cols-2 gap-3">
        {formats.map(({ id, label, hint, icon: Icon }) => {
          const isPending = pending === id
          const isDone = done === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleDownload(id)}
              disabled={pending !== null}
              aria-busy={isPending}
              className="group flex flex-col items-center justify-center gap-1.5 min-h-[96px] p-3 rounded-2xl border theme-divider
                         transition-all duration-200 hover:border-teal-500 hover:bg-teal-500/5 active:scale-[0.97]
                         focus-visible:border-teal-500 disabled:cursor-wait"
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center bg-teal-500/10 text-teal-700 dark:text-teal-300 transition-transform group-hover:scale-110">
                {isPending ? (
                  <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                ) : isDone ? (
                  <Check size={20} aria-hidden="true" />
                ) : (
                  <Icon size={20} aria-hidden="true" />
                )}
              </span>
              <span className="font-semibold text-sm theme-text">{label}</span>
              <span className="text-xs theme-text-muted text-center leading-tight">{hint}</span>
            </button>
          )
        })}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {pending ? `Préparation du fichier ${pending.toUpperCase()}…` : done ? 'Téléchargement lancé' : ''}
      </p>
    </section>
  )
}

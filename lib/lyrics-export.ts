import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { LyricLine } from './lyrics-parser'
import { generateLRCFile } from './lyrics-parser'

/**
 * Génération des fichiers de paroles téléchargeables : PDF, Word (.docx), TXT et LRC.
 */

export const LYRICS_EXPORT_FORMATS = ['pdf', 'docx', 'txt', 'lrc'] as const
export type LyricsExportFormat = (typeof LYRICS_EXPORT_FORMATS)[number]

export interface LyricsDocumentMeta {
  titre: string
  artiste: string
  album?: string | null
}

export const EXPORT_CONTENT_TYPES: Record<LyricsExportFormat, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain; charset=utf-8',
  lrc: 'text/plain; charset=utf-8',
}

const SITE_NAME = 'JoeLyrics'

/** Paroles en texte brut, sans horodatage, strophes conservées */
export function toPlainText(meta: LyricsDocumentMeta, lines: LyricLine[]): string {
  const header = [meta.titre, meta.artiste, meta.album ? `Album : ${meta.album}` : null]
    .filter(Boolean)
    .join('\n')
  const body = lines.map(line => line.text).join('\n')
  return `${header}\n\n${body}\n\n— ${SITE_NAME}\n`
}

/** Fichier karaoké LRC (uniquement si les paroles sont synchronisées) */
export function toLrc(meta: LyricsDocumentMeta, lines: LyricLine[]): string {
  const tags = [`[ti:${meta.titre}]`, `[ar:${meta.artiste}]`]
  if (meta.album) tags.push(`[al:${meta.album}]`)
  tags.push(`[re:${SITE_NAME}]`)
  return `${tags.join('\n')}\n\n${generateLRCFile(lines)}\n`
}

export function hasTimestamps(lines: LyricLine[]): boolean {
  return lines.some(line => line.timestamp >= 0)
}

// ─── Word (.docx) ──────────────────────────────────────────────────────────

export async function toDocx(meta: LyricsDocumentMeta, lines: LyricLine[]): Promise<Buffer> {
  const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } = await import('docx')

  const lyricsParagraphs = lines.map(line =>
    line.text === ''
      ? new Paragraph({ children: [], spacing: { after: 120 } })
      : new Paragraph({ children: [new TextRun({ text: line.text, size: 24 })], spacing: { after: 40 } })
  )

  const doc = new Document({
    creator: SITE_NAME,
    title: `${meta.titre} — ${meta.artiste}`,
    styles: { default: { document: { run: { font: 'Calibri' } } } },
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: meta.titre, bold: true, size: 40, color: '0F766E' })],
            spacing: { after: 80 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: meta.artiste, size: 26, color: '475569' }),
              ...(meta.album ? [new TextRun({ text: `  ·  ${meta.album}`, size: 22, color: '64748B' })] : []),
            ],
            border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '2DD4BF', space: 8 } },
            spacing: { after: 360 },
          }),
          ...lyricsParagraphs,
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 480 },
            children: [new TextRun({ text: `Paroles proposées par ${SITE_NAME}`, size: 18, color: '94A3B8', italics: true })],
          }),
        ],
      },
    ],
  })

  return Packer.toBuffer(doc)
}

// ─── PDF ───────────────────────────────────────────────────────────────────

const FONT_DIR = path.join(process.cwd(), 'node_modules', 'dejavu-fonts-ttf', 'ttf')
const PAGE = { width: 595.28, height: 841.89, margin: 56 } // A4
const COLORS = {
  title: [0.06, 0.46, 0.43],
  text: [0.12, 0.16, 0.23],
  muted: [0.39, 0.45, 0.55],
  accent: [0.18, 0.83, 0.75],
} as const

/** Découpe une ligne trop longue pour la largeur disponible */
function wrapLine(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  if (measure(text) <= maxWidth) return [text]
  const words = text.split(' ')
  const out: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (measure(candidate) <= maxWidth || !current) {
      current = candidate
    } else {
      out.push(current)
      current = word
    }
  }
  if (current) out.push(current)
  return out
}

export async function toPdf(meta: LyricsDocumentMeta, lines: LyricLine[]): Promise<Uint8Array> {
  const { PDFDocument, rgb } = await import('pdf-lib')
  const fontkit = (await import('@pdf-lib/fontkit')).default

  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  pdf.setTitle(`${meta.titre} — ${meta.artiste}`)
  pdf.setAuthor(meta.artiste)
  pdf.setCreator(SITE_NAME)

  // Police Unicode embarquée : accents français et lettres du fon/yoruba (ɛ, ɔ, ɖ…)
  const [regularBytes, boldBytes] = await Promise.all([
    readFile(path.join(FONT_DIR, 'DejaVuSans.ttf')),
    readFile(path.join(FONT_DIR, 'DejaVuSans-Bold.ttf')),
  ])
  const regular = await pdf.embedFont(regularBytes, { subset: true })
  const bold = await pdf.embedFont(boldBytes, { subset: true })

  const color = (c: readonly number[]) => rgb(c[0], c[1], c[2])
  const contentWidth = PAGE.width - PAGE.margin * 2
  const bottomLimit = PAGE.margin + 30
  const LYRIC_SIZE = 12
  const LYRIC_LEADING = 18
  const STANZA_GAP = 10

  let page = pdf.addPage([PAGE.width, PAGE.height])
  let y = PAGE.height - PAGE.margin

  // En-tête
  for (const titleLine of wrapLine(meta.titre, contentWidth, s => bold.widthOfTextAtSize(s, 22))) {
    page.drawText(titleLine, { x: PAGE.margin, y: y - 22, size: 22, font: bold, color: color(COLORS.title) })
    y -= 28
  }
  const subtitle = meta.album ? `${meta.artiste}  ·  ${meta.album}` : meta.artiste
  page.drawText(subtitle, { x: PAGE.margin, y: y - 12, size: 12, font: regular, color: color(COLORS.muted) })
  y -= 26
  page.drawLine({
    start: { x: PAGE.margin, y },
    end: { x: PAGE.width - PAGE.margin, y },
    thickness: 1.5,
    color: color(COLORS.accent),
  })
  y -= 28

  // Paroles
  for (const line of lines) {
    if (line.text === '') {
      y -= STANZA_GAP
      continue
    }
    for (const part of wrapLine(line.text, contentWidth, s => regular.widthOfTextAtSize(s, LYRIC_SIZE))) {
      if (y - LYRIC_LEADING < bottomLimit) {
        page = pdf.addPage([PAGE.width, PAGE.height])
        y = PAGE.height - PAGE.margin
      }
      page.drawText(part, { x: PAGE.margin, y: y - LYRIC_SIZE, size: LYRIC_SIZE, font: regular, color: color(COLORS.text) })
      y -= LYRIC_LEADING
    }
  }

  // Pied de page numéroté
  const pages = pdf.getPages()
  pages.forEach((p, index) => {
    const footer = `${meta.titre} — ${meta.artiste}   ·   ${SITE_NAME}   ·   ${index + 1}/${pages.length}`
    const size = 8
    const width = regular.widthOfTextAtSize(footer, size)
    p.drawText(footer, {
      x: Math.max(PAGE.margin, (PAGE.width - width) / 2),
      y: PAGE.margin / 2,
      size,
      font: regular,
      color: color(COLORS.muted),
    })
  })

  return pdf.save()
}

/** Nom de fichier ASCII sûr pour l'en-tête Content-Disposition */
export function exportFileName(slug: string, format: LyricsExportFormat): string {
  const safe = slug.replace(/[^a-z0-9-]/gi, '').slice(0, 80) || 'paroles'
  return `${safe}-paroles.${format}`
}

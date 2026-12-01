import 'server-only'

/**
 * Extraction du texte des paroles depuis un fichier téléversé par l'admin.
 * Formats acceptés : Word (.docx), PDF (.pdf), texte (.txt), karaoké (.lrc), sous-titres (.srt).
 */

export const MAX_LYRICS_FILE_SIZE = 2 * 1024 * 1024 // 2 Mo (un fichier de paroles pèse rarement plus de 200 Ko)
export const MAX_LYRICS_FILE_SIZE_LABEL = '2 Mo'
export const MAX_LYRICS_TEXT_LENGTH = 100_000 // caractères extraits

export type LyricsFileKind = 'docx' | 'pdf' | 'text'

export class LyricsImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LyricsImportError'
  }
}

const ZIP_MAGIC = [0x50, 0x4b, 0x03, 0x04] // PK\x03\x04 (DOCX = archive ZIP)
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46] // %PDF
const OLE_MAGIC = [0xd0, 0xcf, 0x11, 0xe0] // ancien .doc (Word 97-2003)

function startsWith(bytes: Uint8Array, magic: number[]): boolean {
  return magic.every((byte, i) => bytes[i] === byte)
}

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.')
  return dot === -1 ? '' : fileName.slice(dot + 1).toLowerCase()
}

/**
 * Détermine le type réel du fichier à partir de son contenu (signature binaire),
 * et vérifie qu'il correspond à l'extension annoncée.
 */
export function detectLyricsFileKind(fileName: string, bytes: Uint8Array): LyricsFileKind {
  const ext = extensionOf(fileName)

  if (ext === 'doc' || startsWith(bytes, OLE_MAGIC)) {
    throw new LyricsImportError(
      'Les anciens fichiers Word (.doc) ne sont pas pris en charge : enregistrez-le au format .docx.'
    )
  }

  if (ext === 'docx') {
    if (!startsWith(bytes, ZIP_MAGIC)) throw new LyricsImportError('Le fichier .docx est invalide ou corrompu.')
    return 'docx'
  }

  if (ext === 'pdf') {
    if (!startsWith(bytes, PDF_MAGIC)) throw new LyricsImportError('Le fichier .pdf est invalide ou corrompu.')
    return 'pdf'
  }

  if (ext === 'txt' || ext === 'lrc' || ext === 'srt') {
    if (startsWith(bytes, ZIP_MAGIC) || startsWith(bytes, PDF_MAGIC) || bytes.includes(0)) {
      throw new LyricsImportError('Le fichier texte contient des données binaires.')
    }
    return 'text'
  }

  throw new LyricsImportError('Format non pris en charge. Utilisez un fichier Word (.docx), PDF, TXT ou LRC.')
}

/** Décode un fichier texte en UTF-8 (repli Windows-1252 pour les fichiers Bloc-notes anciens) */
function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^﻿/, '')
  } catch {
    return new TextDecoder('windows-1252').decode(bytes)
  }
}

async function extractDocx(bytes: Uint8Array): Promise<string> {
  const mammoth = await import('mammoth')
  const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) })
  // mammoth sépare chaque paragraphe par « \n\n » : on revient à une ligne par paragraphe,
  // un paragraphe vide (séparation de strophes) reste une ligne vide.
  return result.value.replace(/\n\n/g, '\n')
}

async function extractPdf(bytes: Uint8Array): Promise<string> {
  const { getDocumentProxy, extractText } = await import('unpdf')
  const pdf = await getDocumentProxy(new Uint8Array(bytes))
  const { text } = await extractText(pdf, { mergePages: true })
  return text
}

/** Nettoie le texte extrait : fins de ligne, espaces, lignes vides multiples */
export function normalizeExtractedText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/ /g, ' ')
    .split('\n')
    .map(line => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Extrait le texte des paroles d'un fichier téléversé.
 * @throws LyricsImportError avec un message destiné à l'admin
 */
export async function extractLyricsText(fileName: string, bytes: Uint8Array): Promise<{ kind: LyricsFileKind; text: string }> {
  if (bytes.byteLength === 0) throw new LyricsImportError('Le fichier est vide.')
  if (bytes.byteLength > MAX_LYRICS_FILE_SIZE) throw new LyricsImportError(`Le fichier ne doit pas dépasser ${MAX_LYRICS_FILE_SIZE_LABEL}.`)

  const kind = detectLyricsFileKind(fileName, bytes)

  let raw: string
  try {
    raw = kind === 'docx' ? await extractDocx(bytes) : kind === 'pdf' ? await extractPdf(bytes) : decodeText(bytes)
  } catch (error) {
    console.error(`[paroles] Extraction ${kind} impossible:`, error)
    throw new LyricsImportError(
      kind === 'pdf'
        ? 'Impossible de lire ce PDF (protégé, scanné ou corrompu).'
        : 'Impossible de lire ce fichier Word (corrompu ?).'
    )
  }

  const text = normalizeExtractedText(raw)
  if (!text) {
    throw new LyricsImportError(
      kind === 'pdf'
        ? 'Aucun texte trouvé dans ce PDF (document scanné ?). Utilisez un PDF contenant du texte.'
        : 'Aucun texte trouvé dans ce fichier.'
    )
  }
  if (text.length > MAX_LYRICS_TEXT_LENGTH) {
    throw new LyricsImportError('Le texte extrait est trop long (100 000 caractères maximum).')
  }

  return { kind, text }
}

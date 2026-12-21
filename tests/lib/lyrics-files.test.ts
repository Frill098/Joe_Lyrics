import { describe, it, expect } from 'vitest'
import { parseLyrics } from '@/lib/lyrics-parser'
import { toDocx, toPdf, toLrc, toPlainText, hasTimestamps, exportFileName } from '@/lib/lyrics-export'
import { extractLyricsText, detectLyricsFileKind, LyricsImportError, normalizeExtractedText } from '@/lib/lyrics-import'

const meta = { titre: 'Glorifier Ton Nom', artiste: 'Chorale Test', album: 'Louange' }
// Accents français + lettres du fon (ɛ, ɔ, ɖ) : doivent survivre à l'export
const SOURCE = 'Seigneur je viens devant Toi\nMawu ɖo gbɛ ɔ\n\nÉternel, fidèle, Tu ne changes jamais'
const lines = parseLyrics(SOURCE).lines

const encode = (s: string) => new TextEncoder().encode(s)

describe('export des paroles', () => {
  it('TXT : texte brut avec en-tête et strophes', () => {
    const txt = toPlainText(meta, lines)
    expect(txt).toContain('Glorifier Ton Nom\nChorale Test\nAlbum : Louange')
    expect(txt).toContain('Mawu ɖo gbɛ ɔ\n\nÉternel')
  })

  it('LRC : en-têtes de métadonnées', () => {
    const synced = parseLyrics('[00:01.00] Un').lines
    expect(hasTimestamps(synced)).toBe(true)
    expect(hasTimestamps(lines)).toBe(false)
    expect(toLrc(meta, synced)).toContain('[ti:Glorifier Ton Nom]\n[ar:Chorale Test]\n[al:Louange]')
  })

  it('PDF : fichier valide qui se relit avec les mêmes paroles (y compris ɛ ɔ ɖ)', async () => {
    const pdf = await toPdf(meta, lines)
    expect(new TextDecoder().decode(pdf.slice(0, 4))).toBe('%PDF')

    const { kind, text } = await extractLyricsText('paroles.pdf', pdf)
    expect(kind).toBe('pdf')
    expect(text).toContain('Seigneur je viens devant Toi')
    expect(text).toContain('Mawu ɖo gbɛ ɔ')
    expect(text).toContain('Éternel, fidèle')
  })

  it('Word : fichier .docx valide qui se relit avec les mêmes paroles et strophes', async () => {
    const docx = new Uint8Array(await toDocx(meta, lines))
    const { kind, text } = await extractLyricsText('paroles.docx', docx)
    expect(kind).toBe('docx')
    expect(text).toContain('Seigneur je viens devant Toi\nMawu ɖo gbɛ ɔ\n\nÉternel, fidèle, Tu ne changes jamais')
  })

  it('nom de fichier ASCII sûr', () => {
    expect(exportFileName('glorifier-ton-nom', 'pdf')).toBe('glorifier-ton-nom-paroles.pdf')
    expect(exportFileName('../"evil"', 'txt')).toBe('evil-paroles.txt')
  })
})

describe('import des paroles', () => {
  it('lit un TXT UTF-8 avec BOM', async () => {
    const { text } = await extractLyricsText('a.txt', encode('﻿Amen\n\n\n\nAlléluia'))
    expect(text).toBe('Amen\n\nAlléluia')
  })

  it('lit un TXT Windows-1252 (Bloc-notes ancien)', async () => {
    const latin1 = new Uint8Array([0x46, 0xea, 0x74, 0x65]) // « Fête » en cp1252
    const { text } = await extractLyricsText('a.txt', latin1)
    expect(text).toBe('Fête')
  })

  it('refuse un faux .docx (signature ZIP absente)', () => {
    expect(() => detectLyricsFileKind('x.docx', encode('pas un zip'))).toThrow(LyricsImportError)
  })

  it('refuse un faux .pdf', () => {
    expect(() => detectLyricsFileKind('x.pdf', encode('hello'))).toThrow(/invalide/)
  })

  it('refuse l’ancien format .doc avec un message explicite', () => {
    expect(() => detectLyricsFileKind('x.doc', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]))).toThrow(/\.docx/)
  })

  it('refuse les extensions non prises en charge et les fichiers vides', async () => {
    expect(() => detectLyricsFileKind('x.exe', encode('MZ'))).toThrow(/non pris en charge/)
    await expect(extractLyricsText('a.txt', new Uint8Array())).rejects.toThrow(/vide/)
  })

  it('normalise espaces et lignes vides', () => {
    expect(normalizeExtractedText('  A \t B \r\n\r\n\r\n\r\nC ')).toBe('A B\n\nC')
  })
})

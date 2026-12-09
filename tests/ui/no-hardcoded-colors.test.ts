import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

/**
 * Critère d'acceptation de la refonte : aucune couleur en dur dans app/ et components/.
 * Les couleurs passent par les tokens (classes bg-page, text-fg, bg-accent… ou var(--c-*)).
 * Seules sources autorisées : app/globals.css (déclaration des tokens) et lib/theme-colors.ts.
 */
const root = path.resolve(import.meta.dirname, '../..')

const RULES: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  { name: 'code hexadécimal', pattern: /(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![\w-])/g },
  { name: 'rgb()/hsl() littéral', pattern: /\b(?:rgba?|hsla?)\(\s*\d/g },
  {
    name: 'classe de palette Tailwind',
    pattern:
      /\b(?:bg|text|border(?:-[trblxy])?|from|via|to|ring|ring-offset|fill|stroke|outline|divide|placeholder|decoration|shadow|caret|accent)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\b/g,
  },
  { name: 'couleur nommée en style', pattern: /\b(?:color|background|backgroundColor|borderColor|fill|stroke):\s*['"](?:white|black|red|blue|green|gray|grey)['"]/g },
]

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(name) ? [full] : []
  })
}

function findViolations(): string[] {
  const files = [...sourceFiles(path.join(root, 'app')), ...sourceFiles(path.join(root, 'components'))]
  return files.flatMap(file => {
    const lines = readFileSync(file, 'utf8').split('\n')
    return lines.flatMap((line, index) =>
      RULES.flatMap(({ name, pattern }) =>
        [...line.matchAll(pattern)].map(m => `${path.relative(root, file)}:${index + 1} — ${name} « ${m[0]} »`)
      )
    )
  })
}

describe('aucune couleur en dur (UI-03)', () => {
  it('app/ et components/ n’utilisent que les tokens de couleur', () => {
    expect(findViolations()).toEqual([])
  })
})

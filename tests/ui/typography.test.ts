import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.(tsx?|css)$/.test(name) ? [full] : []
  })
}

const files = [...sourceFiles(path.join(root, 'app')), ...sourceFiles(path.join(root, 'components'))]

describe('typographie (UI-02)', () => {
  it('plus aucune référence à Montserrat dans app/ et components/', () => {
    const offenders = files.filter(f => /montserrat/i.test(readFileSync(f, 'utf8')))
    expect(offenders.map(f => path.relative(root, f))).toEqual([])
  })

  it('les titres utilisent la police de titres (Fraunces via --font-display)', () => {
    const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8')
    expect(css).toMatch(/h1, h2, h3, h4, h5, h6 \{\s*font-family: var\(--font-display\)/)

    const layout = readFileSync(path.join(root, 'app/layout.tsx'), 'utf8')
    expect(layout).toMatch(/Fraunces\(\{[^}]*variable: '--font-display'/)
  })
})

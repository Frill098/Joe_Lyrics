import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8')

/** Retire les blocs @media (min-width: 1024px) { … } (accolades imbriquées comprises) */
function withoutDesktopMedia(source: string): string {
  let out = ''
  let i = 0
  while (i < source.length) {
    const start = source.indexOf('@media (min-width: 1024px)', i)
    if (start === -1) return out + source.slice(i)
    out += source.slice(i, start)
    let depth = 0
    let j = source.indexOf('{', start)
    for (; j < source.length; j++) {
      if (source[j] === '{') depth++
      if (source[j] === '}' && --depth === 0) break
    }
    i = j + 1
  }
  return out
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.tsx$/.test(name) ? [full] : []
  })
}

describe('fluidité sur mobile (UI-08)', () => {
  it('le flou (backdrop-filter) du CSS global est réservé au PC (≥ 1024 px)', () => {
    expect(withoutDesktopMedia(css)).not.toMatch(/backdrop-filter\s*:/)
  })

  it('pas de transition sur body (repaint de toute la page)', () => {
    const body = css.match(/\nbody \{[^}]*\}/)?.[0] ?? ''
    expect(body).not.toMatch(/transition/)
  })

  it('classes backdrop-blur seulement préfixées lg: dans app/ et components/', () => {
    const offenders = [...sourceFiles(path.join(root, 'app')), ...sourceFiles(path.join(root, 'components'))].flatMap(file =>
      [...readFileSync(file, 'utf8').matchAll(/(?<![\w:-])backdrop-blur(?:-\w+)?/g)].map(() => path.relative(root, file))
    )
    expect(offenders).toEqual([])
  })
})

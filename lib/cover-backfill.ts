/**
 * Rattrapage des couleurs dominantes des couvertures déjà en ligne (script
 * scripts/backfill-cover-colors.ts). Dépendances injectées pour être testé sans base ni réseau.
 */

export interface AlbumToBackfill {
  id_album: number
  titre: string
  couverture: string
}

export interface BackfillDeps {
  /** Albums ayant une couverture mais pas encore de couleur */
  findAlbums: () => Promise<AlbumToBackfill[]>
  computeColor: (url: string) => Promise<string | null>
  saveColor: (idAlbum: number, color: string) => Promise<void>
  log: (message: string) => void
}

export interface BackfillReport {
  total: number
  computed: number
  failed: number
  written: number
}

/** Sans `apply`, simulation : les couleurs sont calculées et affichées, rien n'est écrit */
export async function backfillCoverColors(deps: BackfillDeps, apply: boolean): Promise<BackfillReport> {
  const albums = await deps.findAlbums()
  const report: BackfillReport = { total: albums.length, computed: 0, failed: 0, written: 0 }
  for (const album of albums) {
    const color = await deps.computeColor(album.couverture)
    if (!color) {
      report.failed++
      deps.log(`✗ ${album.titre} (#${album.id_album}) : couleur non calculée`)
      continue
    }
    report.computed++
    if (apply) {
      await deps.saveColor(album.id_album, color)
      report.written++
    }
    deps.log(`${apply ? '✓' : '·'} ${album.titre} (#${album.id_album}) : ${color}`)
  }
  return report
}

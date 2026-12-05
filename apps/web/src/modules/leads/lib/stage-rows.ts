import type { Stage, StageCategory, StageDraft } from '@hagalecrm/shared'

export interface StageRow {
  key: string
  id?: string
  name: string
  category: StageCategory
}

export type StageProblem = 'emptyStageName' | 'duplicateStageName' | 'firstStageClosed'

const CLOSED_CATEGORIES: StageCategory[] = ['won', 'lost']

export const toStageRow = (stage: Stage): StageRow => ({ key: stage.id, id: stage.id, name: stage.name, category: stage.category })

export const toStageDraft = ({ id, name, category }: StageRow): StageDraft => ({ ...(id ? { id } : {}), name: name.trim(), category })

export function stageProblemOf(rows: StageRow[]): StageProblem | null {
  const names = rows.map((row) => row.name.trim().toLowerCase())
  if (names.some((name) => name === '')) return 'emptyStageName'
  if (new Set(names).size !== names.length) return 'duplicateStageName'
  const first = rows[0]
  if (first && CLOSED_CATEGORIES.includes(first.category)) return 'firstStageClosed'
  return null
}

export function moveRow(rows: StageRow[], fromKey: string, toKey: string) {
  const from = rows.findIndex((row) => row.key === fromKey)
  const to = rows.findIndex((row) => row.key === toKey)
  if (from === -1 || to === -1 || from === to) return rows
  const next = [...rows]
  const [moved] = next.splice(from, 1)
  if (moved) next.splice(to, 0, moved)
  return next
}

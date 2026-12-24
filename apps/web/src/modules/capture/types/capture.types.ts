import type { ImportRowResult, IntakeStatus } from '@hagalecrm/shared'
import type { LEAD_COLUMNS } from '@/modules/capture/lib/column-mapping'

export type ImportState =
  | { phase: 'idle' }
  | { phase: 'running'; done: number; total: number }
  | { phase: 'finished'; results: ImportRowResult[] }
  | { phase: 'failed'; results: ImportRowResult[]; failedAtRow: number }

export type LeadColumn = (typeof LEAD_COLUMNS)[number]

export type ColumnTarget = LeadColumn | 'attribute' | 'ignore'

export interface CsvTable {
  headers: string[]
  rows: string[][]
}

export interface LoadedFile {
  name: string
  table: CsvTable
}

export type IntakeStatusFilter = IntakeStatus | ''

export interface IntakeEventFilter {
  status: IntakeStatusFilter
  page: number
  pageSize: number
}

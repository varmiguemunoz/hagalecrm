import type { Lead, Stage, MoveLead, StageCategory } from '@hagalecrm/shared'
import type { z } from 'zod'
import type { leadFormSchema } from '@/modules/leads/lib/lead-form'

export interface DragData {
  lead?: Lead
  stage?: Stage
}

export interface LeadCardProps {
  crmId: string
  lead: Lead
  ownerName: string | null
}

export interface LeadPanelFilters extends Record<string, string> {
  stage: string
  owner: string
  status: string
}

export interface BoardMove extends MoveLead {
  lead: Lead
  stage: Stage
}

export type LeadFormInput = z.input<typeof leadFormSchema>

export type LeadFormValues = z.output<typeof leadFormSchema>

export interface StageRow {
  key: string
  id?: string
  name: string
  category: StageCategory
}

export type StageProblem = 'emptyStageName' | 'duplicateStageName' | 'firstStageClosed'

export interface LeadListFilter {
  search: string
  page: number
  pageSize: number
  stageId: string
  ownerId: string
  status: string
}

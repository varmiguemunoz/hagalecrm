export type StageCategory = 'new' | 'contacted' | 'qualified' | 'in_progress' | 'won' | 'lost'

export interface Stage {
  id: string
  crmId: string
  name: string
  order: number
  category: StageCategory
}

export type NewStage = Omit<Stage, 'id'>

export interface StageDraft {
  id: string | null
  name: string
  category: StageCategory
}

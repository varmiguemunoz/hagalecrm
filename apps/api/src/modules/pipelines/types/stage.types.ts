type StageCategory = 'new' | 'contacted' | 'qualified' | 'in_progress' | 'won' | 'lost'

interface Stage {
  id: string
  crmId: string
  name: string
  order: number
  category: StageCategory
}

type NewStage = Omit<Stage, 'id'>

interface StageDraft {
  id: string | null
  name: string
  category: StageCategory
}

export type { NewStage, Stage, StageCategory, StageDraft }

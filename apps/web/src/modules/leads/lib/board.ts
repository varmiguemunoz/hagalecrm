import type { BoardColumn, Lead, LeadStatus, MoveLead, Stage } from '@hagalecrm/shared'

export interface BoardMove extends MoveLead {
  lead: Lead
  stage: Stage
}

export function statusForStage(stage: Stage): LeadStatus {
  if (stage.category === 'won') return 'won'
  if (stage.category === 'lost') return 'lost'
  return 'open'
}

export function moveBetweenColumns(columns: BoardColumn[], { lead, stage, valueCents }: BoardMove) {
  const moved: Lead = { ...lead, stageId: stage.id, status: statusForStage(stage), valueCents: valueCents ?? lead.valueCents }

  return columns.map((column) => {
    if (column.stageId === stage.id) return { ...column, total: column.total + 1, leads: [moved, ...column.leads] }
    if (column.stageId !== lead.stageId) return column
    return { ...column, total: column.total - 1, leads: column.leads.filter((candidate) => candidate.id !== lead.id) }
  })
}

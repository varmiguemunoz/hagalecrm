import type { Lead, LeadChanges, LeadStatus, NewLead } from './lead'

export const LEAD_REPOSITORY = Symbol('LeadRepository')

export interface LeadFilter {
  search?: string
  stageId?: string
  ownerId?: string | null
  status?: LeadStatus
  source?: string
  campaign?: string
  contactId?: string
  companyId?: string
  page: number
  pageSize: number
}

export interface BoardFilter {
  search?: string
  ownerId?: string
}

export interface DuplicateQuery {
  email: string | null
  phoneKey: string | null
  excludeLeadId?: string
}

export interface LeadRepository {
  create(lead: NewLead): Promise<Lead>
  findById(crmId: string, leadId: string): Promise<Lead | null>
  findByIds(crmId: string, leadIds: string[]): Promise<Lead[]>
  findDuplicate(crmId: string, query: DuplicateQuery): Promise<Lead | null>
  update(crmId: string, leadId: string, changes: LeadChanges): Promise<Lead>
  search(crmId: string, filter: LeadFilter): Promise<{ items: Lead[]; total: number }>
  softDelete(crmId: string, leadId: string, actorId: string): Promise<void>
  boardColumn(crmId: string, stageId: string, filter: BoardFilter, limit: number): Promise<{ items: Lead[]; total: number }>
  moveAllToStage(crmId: string, fromStageIds: string[], toStageId: string): Promise<void>
  syncStatusInStage(crmId: string, stageId: string, status: LeadStatus): Promise<void>
  unlinkDirectoryEntry(crmId: string, field: 'contactId' | 'companyId', entryId: string): Promise<void>
}

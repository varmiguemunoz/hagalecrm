import {
  boardSchema,
  type BoardQuery,
  type CreateLead,
  type DiscardLead,
  leadPageSchema,
  leadSchema,
  type MoveLead,
  type StageDraft,
  stageListSchema,
  type UpdateLead,
} from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const LEADS_PAGE_SIZE = 25

export interface LeadListFilter {
  search: string
  page: number
  stageId: string
  ownerId: string
  status: string
}

const leadsPath = (crmId: string) => `/crms/${crmId}/leads`
const leadPath = (crmId: string, leadId: string) => `${leadsPath(crmId)}/${leadId}`

function listParams({ search, page, stageId, ownerId, status }: LeadListFilter) {
  return {
    page,
    pageSize: LEADS_PAGE_SIZE,
    search: search || undefined,
    stageId: stageId || undefined,
    ownerId: ownerId || undefined,
    status: status || undefined,
  }
}

export const leadsService = {
  list: async (crmId: string, filter: LeadListFilter) => {
    const response = await http.get(leadsPath(crmId), { params: listParams(filter) })
    return leadPageSchema.parse(response.data)
  },

  get: async (crmId: string, leadId: string) => {
    const response = await http.get(leadPath(crmId, leadId))
    return leadSchema.parse(response.data)
  },

  create: async (crmId: string, lead: CreateLead) => {
    const response = await http.post(leadsPath(crmId), lead)
    return leadSchema.parse(response.data)
  },

  update: async (crmId: string, leadId: string, changes: UpdateLead) => {
    const response = await http.patch(leadPath(crmId, leadId), changes)
    return leadSchema.parse(response.data)
  },

  discard: async (crmId: string, leadId: string, discard: DiscardLead) => {
    const response = await http.post(`${leadPath(crmId, leadId)}/discard`, discard)
    return leadSchema.parse(response.data)
  },

  restore: async (crmId: string, leadId: string) => {
    const response = await http.post(`${leadPath(crmId, leadId)}/restore`)
    return leadSchema.parse(response.data)
  },

  remove: async (crmId: string, leadId: string) => {
    await http.delete(leadPath(crmId, leadId))
  },

  stages: async (crmId: string) => {
    const response = await http.get(`/crms/${crmId}/stages`)
    return stageListSchema.parse(response.data).stages
  },

  saveStages: async (crmId: string, stages: StageDraft[]) => {
    const response = await http.put(`/crms/${crmId}/stages`, { stages })
    return stageListSchema.parse(response.data).stages
  },

  board: async (crmId: string, { search, ownerId }: BoardQuery) => {
    const params = { search: search || undefined, ownerId: ownerId || undefined }
    const response = await http.get(`/crms/${crmId}/board`, { params })
    return boardSchema.parse(response.data).columns
  },

  move: async (crmId: string, leadId: string, move: MoveLead) => {
    const response = await http.post(`${leadPath(crmId, leadId)}/move`, move)
    return leadSchema.parse(response.data)
  },
}

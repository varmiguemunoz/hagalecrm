import {
  agencyCrmDetailSchema,
  agencyCrmPageSchema,
  type CreateAgencyCrm,
  type CrmAgreement,
  crmAgreementResponseSchema,
  savedCrmAgreementSchema,
  type UpdateAgencyCrm,
} from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const CRMS_PAGE_SIZE = 20

export interface CrmListFilter {
  search: string
  page: number
}

const crmsPath = (agencyId: string) => `/agencies/${agencyId}/crms`
const crmPath = (agencyId: string, crmId: string) => `${crmsPath(agencyId)}/${crmId}`

export const agencyCrmsService = {
  list: async (agencyId: string, { search, page }: CrmListFilter) => {
    const params = { page, pageSize: CRMS_PAGE_SIZE, search: search || undefined }
    const response = await http.get(crmsPath(agencyId), { params })
    return agencyCrmPageSchema.parse(response.data)
  },

  get: async (agencyId: string, crmId: string) => {
    const response = await http.get(crmPath(agencyId, crmId))
    return agencyCrmDetailSchema.parse(response.data)
  },

  create: async (agencyId: string, crm: CreateAgencyCrm) => {
    const response = await http.post(crmsPath(agencyId), crm)
    return agencyCrmDetailSchema.parse(response.data)
  },

  update: async (agencyId: string, crmId: string, changes: UpdateAgencyCrm) => {
    const response = await http.patch(crmPath(agencyId, crmId), changes)
    return agencyCrmDetailSchema.parse(response.data)
  },

  saveAgreement: async (agencyId: string, crmId: string, agreement: CrmAgreement) => {
    const response = await http.put(`${crmPath(agencyId, crmId)}/agreement`, agreement)
    return savedCrmAgreementSchema.parse(response.data)
  },

  getClientAgreement: async (crmId: string) => {
    const response = await http.get(`/crms/${crmId}/agreement`)
    return crmAgreementResponseSchema.parse(response.data)
  },
}

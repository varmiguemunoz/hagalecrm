import {
  type ImportRow,
  importReportSchema,
  intakeEventPageSchema,
  type IntakeStatus,
  webhookIntegrationSchema,
  webhookKeySchema,
} from '@hagalecrm/shared'
import { env } from '@/modules/core/lib/env'
import { http } from '@/modules/core/lib/http'

export const EVENTS_PAGE_SIZE = 25

export interface IntakeEventFilter {
  status: IntakeStatus | ''
  page: number
}

export const intakeUrl = (key: string) => `${env.VITE_API_URL}/intake/${key}`

export const captureService = {
  webhook: async (crmId: string) => {
    const response = await http.get(`/crms/${crmId}/integrations/webhook`)
    return webhookIntegrationSchema.parse(response.data)
  },

  rotateKey: async (crmId: string) => {
    const response = await http.post(`/crms/${crmId}/integrations/webhook/key`)
    return webhookKeySchema.parse(response.data)
  },

  events: async (crmId: string, { status, page }: IntakeEventFilter) => {
    const params = { page, pageSize: EVENTS_PAGE_SIZE, status: status || undefined }
    const response = await http.get(`/crms/${crmId}/intake-events`, { params })
    return intakeEventPageSchema.parse(response.data)
  },

  importBatch: async (crmId: string, firstRowNumber: number, rows: ImportRow[]) => {
    const response = await http.post(`/crms/${crmId}/leads-import`, { firstRowNumber, rows })
    return importReportSchema.parse(response.data).results
  },

  exportLeads: async (crmId: string, params: Record<string, string>) => {
    const response = await http.get<Blob>(`/crms/${crmId}/leads-export`, { params, responseType: 'blob' })
    return response.data
  },
}

import {
  type ImportRow,
  importReportSchema,
  intakeEventPageSchema,
  type IntakeStatus,
  webhookIntegrationSchema,
  webhookKeySchema,
  type WebhookSettings,
} from '@hagalecrm/shared'
import { env } from '@/modules/core/lib/env'
import { http } from '@/modules/core/lib/http'

export interface IntakeEventFilter {
  status: IntakeStatus | ''
  page: number
  pageSize: number
}

export const intakeUrl = (key: string) => `${env.VITE_API_URL}/intake/${key}`

export const captureService = {
  webhook: async (crmId: string) => {
    const response = await http.get(`/crms/${crmId}/integrations/webhook`)
    return webhookIntegrationSchema.parse(response.data)
  },

  saveSettings: async (crmId: string, settings: WebhookSettings) => {
    const response = await http.put(`/crms/${crmId}/integrations/webhook/settings`, settings)
    return webhookIntegrationSchema.parse(response.data)
  },

  rotateKey: async (crmId: string) => {
    const response = await http.post(`/crms/${crmId}/integrations/webhook/key`)
    return webhookKeySchema.parse(response.data)
  },

  events: async (crmId: string, { status, page, pageSize }: IntakeEventFilter) => {
    const params = { page, pageSize, status: status || undefined }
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

import { metaConversionsStatusSchema, type SaveMetaConversions } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

const metaPath = (crmId: string) => `/crms/${crmId}/meta-conversions`

export const conversionsService = {
  metaStatus: async (crmId: string) => {
    const response = await http.get(metaPath(crmId))
    return metaConversionsStatusSchema.parse(response.data)
  },

  connectMeta: async (crmId: string, settings: SaveMetaConversions) => {
    const response = await http.put(metaPath(crmId), settings)
    return metaConversionsStatusSchema.parse(response.data)
  },

  disconnectMeta: async (crmId: string) => {
    await http.delete(metaPath(crmId))
  },
}

import { meSchema } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export type { CurrentUser, Me } from '@hagalecrm/shared'

export const authService = {
  getMe: async () => {
    const response = await http.get('/me')
    return meSchema.parse(response.data)
  },
}

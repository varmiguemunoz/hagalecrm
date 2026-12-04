import { currentUserSchema } from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export type { CurrentUser } from '@hagalecrm/shared'

export const authService = {
  getCurrentUser: async () => {
    const response = await http.get('/me')
    return currentUserSchema.parse(response.data)
  },
}

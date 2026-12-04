import { queryOptions } from '@tanstack/react-query'
import { authService } from '@/modules/auth/services/auth.service'

export const authQueries = {
  currentUser: () =>
    queryOptions({
      queryKey: ['auth', 'current-user'],
      queryFn: authService.getCurrentUser,
      staleTime: 5 * 60_000,
    }),
}

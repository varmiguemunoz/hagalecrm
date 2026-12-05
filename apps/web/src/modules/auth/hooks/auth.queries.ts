import { queryOptions } from '@tanstack/react-query'
import { authService } from '@/modules/auth/services/auth.service'

export const authQueries = {
  me: () =>
    queryOptions({
      queryKey: ['auth', 'me'],
      queryFn: authService.getMe,
      staleTime: 5 * 60_000,
    }),
}

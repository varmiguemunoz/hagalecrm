import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authQueries } from '@/modules/auth/hooks/auth.queries'
import { authService } from '@/modules/auth/services/auth.service'

export function useSaveMyPhone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: authService.savePhone,
    onSuccess: (user) => queryClient.setQueryData(authQueries.me().queryKey, (me) => (me ? { ...me, user } : me)),
  })
}

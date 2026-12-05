import { useMutation, useQueryClient } from '@tanstack/react-query'
import { directoryKeys } from '@/modules/directory/hooks/directory.queries'
import { directoryService } from '@/modules/directory/services/directory.service'

export function useLinkLeadToContact(crmId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (leadId: string) => directoryService.linkLeadToContact(crmId, leadId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: directoryKeys.all(crmId) }),
  })
}

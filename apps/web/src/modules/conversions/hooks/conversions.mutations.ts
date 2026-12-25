import type { SaveMetaConversions } from '@hagalecrm/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { conversionsKeys } from '@/modules/conversions/hooks/conversions.queries'
import { conversionsMessages } from '@/modules/conversions/messages'
import { conversionsService } from '@/modules/conversions/services/conversions.service'
import { readApiErrorReason } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'

export function useConnectMeta(crmId: string) {
  const t = useT(conversionsMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (settings: SaveMetaConversions) => conversionsService.connectMeta(crmId, settings),
    onSuccess: async () => {
      toast.success(t('connected'))
      await queryClient.invalidateQueries({ queryKey: conversionsKeys.metaStatus(crmId) })
    },
    onError: (error) => toast.error(t(readApiErrorReason(error) === 'meta_not_available' ? 'notAvailable' : 'connectFailed')),
  })
}

export function useDisconnectMeta(crmId: string) {
  const t = useT(conversionsMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => conversionsService.disconnectMeta(crmId),
    onSuccess: async () => {
      toast.success(t('disconnected'))
      await queryClient.invalidateQueries({ queryKey: conversionsKeys.metaStatus(crmId) })
    },
    onError: () => toast.error(t('disconnectFailed')),
  })
}

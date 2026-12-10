import type { Lead } from '@hagalecrm/shared'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { useT } from '@/modules/core/lib/i18n'
import { useDeleteLead } from '@/modules/leads/hooks/leads.mutations'
import { leadsMessages } from '@/modules/leads/messages'

interface DeleteLeadDialogProps {
  crmId: string
  lead: Lead
  isOpen: boolean
  onClose: () => void
}

export function DeleteLeadDialog({ crmId, lead, isOpen, onClose }: DeleteLeadDialogProps) {
  const t = useT(leadsMessages)
  const deleteLead = useDeleteLead(crmId, lead.id)

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={t('deleteTitle', { name: lead.name })}
      body={t('deleteBody')}
      confirmLabel={t('deleteForGood')}
      tone="danger"
      isConfirming={deleteLead.isPending}
      onConfirm={() => deleteLead.mutate()}
      onClose={onClose}
    />
  )
}

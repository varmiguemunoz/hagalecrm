import type { Lead } from '@hagalecrm/shared'
import { Modal } from '@/modules/core/components/Modal'
import { useT } from '@/modules/core/lib/i18n'
import { WonForm } from '@/modules/leads/components/dialogs/WonForm'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface WonDialogProps {
  lead: Lead | null
  onConfirm: (valueCents: number | null) => void
  onClose: () => void
}

export function WonDialog({ lead, onConfirm, onClose }: WonDialogProps) {
  const t = useT(pipelineMessages)

  return (
    <Modal isOpen={lead !== null} onClose={onClose} title={t('wonTitle', { name: lead?.name ?? '' })}>
      {lead && <WonForm key={lead.id} lead={lead} onConfirm={onConfirm} onClose={onClose} />}
    </Modal>
  )
}

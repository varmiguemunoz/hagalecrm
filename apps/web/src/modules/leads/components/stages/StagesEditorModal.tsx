import { useQuery } from '@tanstack/react-query'
import { Modal } from '@/modules/core/components/Modal'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import { StagesForm } from '@/modules/leads/components/stages/StagesForm'

interface StagesEditorModalProps {
  crmId: string
  isOpen: boolean
  onClose: () => void
}

export function StagesEditorModal({ crmId, isOpen, onClose }: StagesEditorModalProps) {
  const t = useT(pipelineMessages)
  const stagesQuery = useQuery(leadsQueries.stages(crmId))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('stagesTitle')} size="wide">
      {isOpen && stagesQuery.data ? (
        <StagesForm key={stagesQuery.dataUpdatedAt} crmId={crmId} stages={stagesQuery.data} onSaved={onClose} onCancel={onClose} />
      ) : (
        <Skeleton className="h-64 w-full" />
      )}
    </Modal>
  )
}

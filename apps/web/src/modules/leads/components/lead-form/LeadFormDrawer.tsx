import type { Lead, Stage } from '@hagalecrm/shared'
import { Drawer } from '@/modules/core/components/Drawer'
import { useT } from '@/modules/core/lib/i18n'
import { leadsMessages } from '@/modules/leads/messages'
import { LeadFormPanel } from '@/modules/leads/components/lead-form/LeadFormPanel'

interface LeadFormDrawerProps {
  crmId: string
  lead: Lead | null
  isOpen: boolean
  stages?: Stage[]
  onClose: () => void
}

export function LeadFormDrawer({ crmId, lead, isOpen, stages, onClose }: LeadFormDrawerProps) {
  const t = useT(leadsMessages)
  const title = lead ? t('editTitle') : t('createTitle')

  return (
    <Drawer isOpen={isOpen} onClose={onClose} label={title} size="wide">
      {isOpen && <LeadFormPanel crmId={crmId} lead={lead} title={title} stages={stages} onClose={onClose} />}
    </Drawer>
  )
}

import type { OrganizationStatus } from '@hagalecrm/shared'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { useT } from '@/modules/core/lib/i18n'

export function CrmStatusBadge({ status }: { status: OrganizationStatus }) {
  const t = useT(agencyCrmsMessages)
  return status === 'active' ? <Badge tone="success">{t('active')}</Badge> : <Badge tone="warning">{t('paused')}</Badge>
}

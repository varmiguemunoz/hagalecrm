import type { LeadStatus } from '@hagalecrm/shared'
import { Badge, type BadgeTone } from '@/modules/core/design-system/Badge'
import { useT } from '@/modules/core/lib/i18n'
import { leadsMessages } from '@/modules/leads/messages'

const statusTones: Record<LeadStatus, BadgeTone> = {
  open: 'neutral',
  won: 'success',
  lost: 'danger',
  discarded: 'warning',
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const t = useT(leadsMessages)
  return <Badge tone={statusTones[status]}>{t(status)}</Badge>
}

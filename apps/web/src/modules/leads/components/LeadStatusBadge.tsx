import type { LeadStatus } from '@hagalecrm/shared'
import { Badge } from '@/modules/core/design-system/Badge'
import { useT } from '@/modules/core/lib/i18n'
import { leadsMessages } from '@/modules/leads/messages'
import type { BadgeTone } from '@/modules/core/types/design-system.types'

const STATUS_TONES: Record<LeadStatus, BadgeTone> = {
  open: 'neutral',
  won: 'success',
  lost: 'danger',
  discarded: 'warning',
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const t = useT(leadsMessages)
  return <Badge tone={STATUS_TONES[status]}>{t(status)}</Badge>
}

import type { IntakeEventPage, IntakeStatus } from '@hagalecrm/shared'
import type { BadgeTone } from '@/modules/core/types/design-system.types'

export const EVENTS_PAGE_SIZE = 20

export const STATUS_TONES: Record<IntakeStatus, BadgeTone> = { created: 'success', duplicate: 'warning', error: 'danger' }

export function nextEventsPage({ page, pageSize, total }: IntakeEventPage) {
  return page * pageSize < total ? page + 1 : undefined
}

import type { ManualActivityType } from '@hagalecrm/shared'
import type { BadgeTone } from '@/modules/core/types/design-system.types'

export const ACTIVITY_TONES: Record<ManualActivityType, BadgeTone> = {
  task: 'accent',
  note: 'highlight',
  call: 'info',
  meeting: 'success',
  comment: 'warning',
}

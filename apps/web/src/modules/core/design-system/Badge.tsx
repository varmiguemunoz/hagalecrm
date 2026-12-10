import type { ReactNode } from 'react'
import { cn } from '@/modules/core/lib/cn'
import type { BadgeTone } from '@/modules/core/types/design-system.types'

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-sunken text-muted',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  accent: 'bg-accent-soft text-accent',
  info: 'bg-info-soft text-info',
  highlight: 'bg-highlight-soft text-highlight',
}

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 label-text', TONE_CLASSES[tone])}>{children}</span>
}

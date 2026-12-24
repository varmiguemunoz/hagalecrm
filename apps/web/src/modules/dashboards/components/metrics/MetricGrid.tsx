import type { ReactNode } from 'react'
import { cn } from '@/modules/core/lib/cn'

export function MetricGrid({ children, isBusy = false }: { children: ReactNode; isBusy?: boolean }) {
  return (
    <div aria-busy={isBusy} className={cn('grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3', isBusy && 'opacity-60')}>
      {children}
    </div>
  )
}

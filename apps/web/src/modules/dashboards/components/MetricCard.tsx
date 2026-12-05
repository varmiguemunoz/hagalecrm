import type { ReactNode } from 'react'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { cn } from '@/modules/core/utils/cn'

interface MetricCardProps {
  label: string
  value: ReactNode
  hint?: string
  isHighlighted?: boolean
}

export function MetricCard({ label, value, hint, isHighlighted = false }: MetricCardProps) {
  return (
    <div className="rounded-ui border border-line bg-surface p-5">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="mt-3 numeric text-numeral-lg">
        <span className={isHighlighted ? 'text-accent' : undefined}>{value}</span>
      </dd>
      {hint && <dd className="mt-2 text-sm text-muted">{hint}</dd>}
    </div>
  )
}

export function MetricGrid({ children, isBusy = false }: { children: ReactNode; isBusy?: boolean }) {
  return (
    <dl aria-busy={isBusy} className={cn('grid gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3', isBusy && 'opacity-60')}>
      {children}
    </dl>
  )
}

export function MetricGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-ui border border-line bg-surface p-5">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="mt-4 h-10 w-1/3" />
          <Skeleton className="mt-3 h-4 w-2/3" />
        </div>
      ))}
    </div>
  )
}

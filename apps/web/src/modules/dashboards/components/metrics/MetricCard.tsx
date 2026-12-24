import type { ReactNode } from 'react'

interface MetricCardProps {
  label: string
  value: ReactNode
  hint?: string
  isHighlighted?: boolean
}

export function MetricCard({ label, value, hint, isHighlighted = false }: MetricCardProps) {
  return (
    <dl className="h-full rounded-ui border border-line bg-surface p-5">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="mt-3 numeric text-numeral-lg">
        <span className={isHighlighted ? 'text-accent' : undefined}>{value}</span>
      </dd>
      {hint && <dd className="mt-2 text-sm text-muted">{hint}</dd>}
    </dl>
  )
}

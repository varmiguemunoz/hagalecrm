import type { ReactNode } from 'react'

export function AgreementSummaryRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-sm text-muted">{term}</dt>
      <dd className="font-semibold tabular-nums sm:text-right">{children}</dd>
    </div>
  )
}

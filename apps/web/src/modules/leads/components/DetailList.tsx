import type { ReactNode } from 'react'

export interface DetailItem {
  label: string
  value: ReactNode
}

export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="divide-y divide-line rounded-ui border border-line bg-surface">
      {items.map((item) => (
        <div key={item.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
          <dt className="text-sm text-muted">{item.label}</dt>
          <dd className="break-words">{item.value ?? <span className="text-muted">—</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

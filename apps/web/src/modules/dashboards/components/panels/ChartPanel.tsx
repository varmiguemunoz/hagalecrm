import { type ReactNode, useId } from 'react'
import { cn } from '@/modules/core/lib/cn'

interface ChartPanelProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

export function ChartPanel({ title, description, children, className }: ChartPanelProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className={cn('min-w-0 rounded-ui border border-line bg-surface p-5', className)}>
      <h2 id={headingId} className="title-display text-section-title">
        {title}
      </h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

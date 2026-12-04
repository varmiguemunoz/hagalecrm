import type { ReactNode } from 'react'
import { cn } from '@/modules/core/utils/cn'

interface StateMessageProps {
  icon: ReactNode
  title: string
  body: string
  action?: ReactNode
  tone?: 'neutral' | 'danger'
  headingLevel?: 'h1' | 'h2'
}

export function StateMessage({ icon, title, body, action, tone = 'neutral', headingLevel = 'h2' }: StateMessageProps) {
  const Heading = headingLevel
  const isError = tone === 'danger'

  return (
    <div role={isError ? 'alert' : undefined} className="flex flex-col items-start gap-3 py-8">
      <span className={cn('grid size-10 place-items-center rounded-full', isError ? 'bg-danger-soft text-danger' : 'bg-sunken text-muted')}>
        {icon}
      </span>
      <div className="max-w-md">
        <Heading className="title-display text-section-title">{title}</Heading>
        <p className="mt-2 text-sm text-muted">{body}</p>
      </div>
      {action}
    </div>
  )
}

import { type ReactNode, useId } from 'react'

export function OptionGroup({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()

  return (
    <div className="flex flex-col gap-1">
      <p id={titleId} className="label-text px-2 pt-1 text-muted">
        {title}
      </p>
      <ul aria-labelledby={titleId} className="flex flex-col">
        {children}
      </ul>
    </div>
  )
}

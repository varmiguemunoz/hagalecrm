import { type ReactNode, useId } from 'react'

interface SettingsSectionProps {
  title: string
  description: string
  id?: string
  children: ReactNode
}

export function SettingsSection({ title, description, id, children }: SettingsSectionProps) {
  const titleId = useId()

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="grid scroll-mt-8 gap-6 border-t border-line py-10 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"
    >
      <div className="flex max-w-sm flex-col gap-2">
        <h2 id={titleId} className="title-display text-section-title">
          {title}
        </h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  )
}

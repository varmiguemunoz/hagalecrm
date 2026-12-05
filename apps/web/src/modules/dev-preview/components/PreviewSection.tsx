import type { ReactNode } from 'react'

export function PreviewSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="title-display text-section-title">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

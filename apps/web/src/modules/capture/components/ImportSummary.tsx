import type { ReactNode } from 'react'

export function ImportSummary({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <li className="flex items-center gap-2 rounded-ui border border-line bg-surface px-4 py-3 font-semibold">
      {icon}
      {text}
    </li>
  )
}

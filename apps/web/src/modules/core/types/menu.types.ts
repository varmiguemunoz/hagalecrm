import type { ReactNode } from 'react'

export interface ActionMenuItem {
  label: string
  icon: ReactNode
  tone?: 'default' | 'danger'
  onSelect: () => void
}

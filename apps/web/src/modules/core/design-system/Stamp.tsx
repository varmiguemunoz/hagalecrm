import type { ReactNode } from 'react'
import { cn } from '@/modules/core/utils/cn'

export type StampInk = 1 | 2 | 3
type StampSize = 'sm' | 'lg'

const inkClasses: Record<StampInk, string> = {
  1: 'border-stamp-1 text-stamp-1',
  2: 'border-stamp-2 text-stamp-2',
  3: 'border-stamp-3 text-stamp-3',
}

const sizeClasses: Record<StampSize, { perforation: string; frame: string; value: string }> = {
  sm: { perforation: '', frame: 'gap-1 px-3 py-2', value: 'text-numeral-sm' },
  lg: { perforation: '[--hole:4px] [--pitch:12px]', frame: 'gap-3 p-4', value: 'text-numeral-lg' },
}

interface StampProps {
  value: ReactNode
  unit: string
  ink?: StampInk
  size?: StampSize
  children?: ReactNode
  className?: string
}

export function Stamp({ value, unit, ink = 1, size = 'sm', children, className }: StampProps) {
  const sizes = sizeClasses[size]

  return (
    <div className={cn('drop-shadow-[0_1px_2px_var(--app-shadow-color)]', className)}>
      <div className={cn('stamp bg-surface', sizes.perforation)}>
        <div className={cn('flex h-full flex-col border-2', inkClasses[ink], sizes.frame)}>
          <p className="flex items-baseline gap-1.5">
            <span className={cn('numeric', sizes.value)}>{value}</span>
            <span className="label-text">{unit}</span>
          </p>
          {children && <div className="text-ink">{children}</div>}
        </div>
      </div>
    </div>
  )
}

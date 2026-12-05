import type { ReactNode } from 'react'
import { cn } from '@/modules/core/utils/cn'

export function CenteredPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className={cn('w-full', className)}>{children}</div>
    </div>
  )
}

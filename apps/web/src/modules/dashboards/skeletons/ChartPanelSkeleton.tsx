import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { cn } from '@/modules/core/lib/cn'

export function ChartPanelSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('rounded-ui border border-line bg-surface p-5', className)}>
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="mt-6 h-40 w-full" />
    </div>
  )
}

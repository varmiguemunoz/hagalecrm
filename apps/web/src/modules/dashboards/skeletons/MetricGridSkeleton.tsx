import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function MetricGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-ui border border-line bg-surface p-5">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="mt-4 h-10 w-1/3" />
          <Skeleton className="mt-3 h-4 w-2/3" />
        </div>
      ))}
    </div>
  )
}

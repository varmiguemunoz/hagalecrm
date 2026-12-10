import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function ClerkCardSkeleton() {
  return (
    <div className="flex w-full max-w-100 flex-col gap-4 rounded-ui border border-line bg-surface p-8">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="mt-4 h-10" />
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
    </div>
  )
}

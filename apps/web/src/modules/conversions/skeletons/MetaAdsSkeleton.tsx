import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function MetaAdsSkeleton() {
  return (
    <div aria-hidden className="flex max-w-md flex-col gap-4">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-10 w-32" />
    </div>
  )
}

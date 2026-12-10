import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function AgencyCrmsSkeleton() {
  return (
    <li className="flex flex-col gap-1 px-2 py-1">
      <Skeleton className="h-7" />
      <Skeleton className="h-7 w-4/5" />
      <Skeleton className="h-7 w-3/5" />
    </li>
  )
}

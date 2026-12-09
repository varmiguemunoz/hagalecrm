import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function InvitationSkeleton() {
  return (
    <div className="flex max-w-xl flex-col gap-4 py-8">
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-10 w-48" />
    </div>
  )
}

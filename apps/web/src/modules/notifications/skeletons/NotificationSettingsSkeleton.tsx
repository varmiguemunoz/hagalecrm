import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function NotificationSettingsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-10 w-40" />
    </div>
  )
}

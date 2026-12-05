import { ClerkLoading } from '@clerk/react'
import type { ReactNode } from 'react'
import { CenteredPage } from '@/modules/core/components/CenteredPage'
import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function ClerkCard({ children }: { children: ReactNode }) {
  return (
    <CenteredPage className="grid place-items-center">
      <ClerkLoading>
        <ClerkCardSkeleton />
      </ClerkLoading>
      {children}
    </CenteredPage>
  )
}

function ClerkCardSkeleton() {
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

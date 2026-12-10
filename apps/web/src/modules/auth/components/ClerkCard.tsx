import { ClerkLoading } from '@clerk/react'
import type { ReactNode } from 'react'
import { CenteredPage } from '@/modules/core/components/CenteredPage'
import { ClerkCardSkeleton } from '@/modules/auth/skeletons/ClerkCardSkeleton'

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

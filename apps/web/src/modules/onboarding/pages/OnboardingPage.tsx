import { useState } from 'react'
import { CenteredPage } from '@/modules/core/components/CenteredPage'
import type { OnboardingKind } from '@/modules/onboarding/types/onboarding.types'
import { OnboardingStep } from '@/modules/onboarding/components/OnboardingStep'

export function OnboardingPage() {
  const [kind, setKind] = useState<OnboardingKind | null>(null)

  return (
    <CenteredPage className="max-w-2xl">
      <OnboardingStep kind={kind} onChoose={setKind} />
    </CenteredPage>
  )
}

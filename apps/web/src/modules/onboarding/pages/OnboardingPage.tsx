import { useState } from 'react'
import { CenteredPage } from '@/modules/core/components/CenteredPage'
import { AgencyOnboardingForm } from '@/modules/onboarding/components/AgencyOnboardingForm'
import { CrmOnboardingForm } from '@/modules/onboarding/components/CrmOnboardingForm'
import { type OnboardingKind, OnboardingChoice } from '@/modules/onboarding/components/OnboardingChoice'

function OnboardingStep({ kind, onChoose }: { kind: OnboardingKind | null; onChoose: (kind: OnboardingKind | null) => void }) {
  const goBack = () => onChoose(null)

  if (kind === 'agency') return <AgencyOnboardingForm onBack={goBack} />
  if (kind === 'crm') return <CrmOnboardingForm onBack={goBack} />
  return <OnboardingChoice onChoose={onChoose} />
}

export function OnboardingPage() {
  const [kind, setKind] = useState<OnboardingKind | null>(null)

  return (
    <CenteredPage className="max-w-2xl">
      <OnboardingStep kind={kind} onChoose={setKind} />
    </CenteredPage>
  )
}

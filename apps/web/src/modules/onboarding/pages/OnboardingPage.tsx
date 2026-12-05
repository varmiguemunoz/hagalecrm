import { useState } from 'react'
import { AgencyOnboardingForm } from '@/modules/onboarding/components/AgencyOnboardingForm'
import { CrmOnboardingForm } from '@/modules/onboarding/components/CrmOnboardingForm'
import { type OnboardingKind, OnboardingChoice } from '@/modules/onboarding/components/OnboardingChoice'

export function OnboardingPage() {
  const [kind, setKind] = useState<OnboardingKind | null>(null)
  const goBack = () => setKind(null)

  if (kind === 'agency') return <AgencyOnboardingForm onBack={goBack} />
  if (kind === 'crm') return <CrmOnboardingForm onBack={goBack} />
  return <OnboardingChoice onChoose={setKind} />
}

import { AgencyOnboardingForm } from '@/modules/onboarding/components/AgencyOnboardingForm'
import { CrmOnboardingForm } from '@/modules/onboarding/components/CrmOnboardingForm'
import { OnboardingChoice } from '@/modules/onboarding/components/OnboardingChoice'
import type { OnboardingKind } from '@/modules/onboarding/types/onboarding.types'

export function OnboardingStep({ kind, onChoose }: { kind: OnboardingKind | null; onChoose: (kind: OnboardingKind | null) => void }) {
  const goBack = () => onChoose(null)

  if (kind === 'agency') return <AgencyOnboardingForm onBack={goBack} />
  if (kind === 'crm') return <CrmOnboardingForm onBack={goBack} />
  return <OnboardingChoice onChoose={onChoose} />
}

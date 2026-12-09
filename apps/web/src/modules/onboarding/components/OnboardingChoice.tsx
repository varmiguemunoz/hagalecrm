import { LuBriefcase, LuChevronRight, LuStore } from 'react-icons/lu'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { onboardingMessages } from '@/modules/onboarding/messages'
import type { OnboardingKind } from '@/modules/onboarding/types/onboarding.types'

interface ChoiceProps {
  onChoose: (kind: OnboardingKind) => void
}

export function OnboardingChoice({ onChoose }: ChoiceProps) {
  const t = useT(onboardingMessages)

  const options = [
    { kind: 'crm' as const, icon: <LuStore aria-hidden className="size-5" />, title: t('crmOption'), body: t('crmOptionBody') },
    {
      kind: 'agency' as const,
      icon: <LuBriefcase aria-hidden className="size-5" />,
      title: t('agencyOption'),
      body: t('agencyOptionBody'),
    },
  ]

  return (
    <>
      <PageHeader title={t('chooseTitle')} description={t('chooseDescription')} />
      <ul className="flex max-w-2xl flex-col divide-y divide-line rounded-ui border border-line-strong">
        {options.map((option) => (
          <li key={option.kind}>
            <button
              type="button"
              onClick={() => onChoose(option.kind)}
              className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-surface"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sunken text-ink">{option.icon}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-semibold">{option.title}</span>
                <span className="text-sm text-muted">{option.body}</span>
              </span>
              <LuChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

import { captureMessages } from '@/modules/capture/messages'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'

export function ImportSteps({ current }: { current: 0 | 1 | 2 }) {
  const t = useT(captureMessages)
  const steps = [t('stepFile'), t('stepColumns'), t('stepResult')]

  return (
    <ol className="mb-8 flex flex-wrap gap-2">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? 'step' : undefined}
          className={cn(
            'label-text rounded-full border px-3 py-1',
            index === current ? 'border-ink bg-ink text-paper' : index < current ? 'border-line-strong text-ink' : 'border-line text-muted',
          )}
        >
          {index + 1}. {step}
        </li>
      ))}
    </ol>
  )
}

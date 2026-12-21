import type { CrmPerson } from '@hagalecrm/shared'
import { type ReactNode, useId } from 'react'
import { LuCircleAlert } from 'react-icons/lu'
import { isMissingPeople, toggleRecipient } from '@/modules/notifications/lib/recipients'
import { notificationsMessages } from '@/modules/notifications/messages'
import type { Recipients } from '@/modules/notifications/types/notifications.types'
import { useT } from '@/modules/core/lib/i18n'
import { personOptions } from '@/modules/workspaces'

interface RecipientsFieldProps {
  legend: string
  hint: string
  defaultLabel: string
  defaultHint: string
  chosenLabel: string
  value: Recipients
  people: CrmPerson[]
  onChange: (recipients: Recipients) => void
  children?: ReactNode
}

const OPTION_CLASSES = 'flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-surface has-checked:bg-surface'

export function RecipientsField(props: RecipientsFieldProps) {
  const { legend, hint, defaultLabel, defaultHint, chosenLabel, value, people, onChange, children } = props
  const t = useT(notificationsMessages)
  const name = useId()
  const hintId = useId()
  const isCustom = value !== null

  return (
    <fieldset aria-describedby={hintId} className="flex flex-col gap-2">
      <legend className="text-sm font-semibold">{legend}</legend>
      <p id={hintId} className="text-sm text-muted">
        {hint}
      </p>
      {children}
      <div className="mt-1 flex flex-col divide-y divide-line rounded-ui border border-line-strong">
        <label className={OPTION_CLASSES}>
          <input type="radio" name={name} checked={!isCustom} onChange={() => onChange(null)} className="mt-1 size-4 shrink-0" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm font-semibold">{defaultLabel}</span>
            <span className="text-sm text-muted">{defaultHint}</span>
          </span>
        </label>
        <label className={OPTION_CLASSES}>
          <input type="radio" name={name} checked={isCustom} onChange={() => onChange(value ?? [])} className="mt-1 size-4 shrink-0" />
          <span className="text-sm font-semibold">{chosenLabel}</span>
        </label>
        {isCustom && (
          <div className="flex flex-col gap-2 px-4 py-3 pl-11">
            {personOptions(people).map((person) => (
              <label key={person.value} className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={value.includes(person.value)}
                  onChange={() => onChange(toggleRecipient(value, person.value))}
                  className="size-4 shrink-0 accent-accent"
                />
                {person.label}
              </label>
            ))}
          </div>
        )}
      </div>
      {isMissingPeople(value) && (
        <p className="flex items-start gap-1.5 text-sm text-danger">
          <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('pickSomeone')}
        </p>
      )}
    </fieldset>
  )
}

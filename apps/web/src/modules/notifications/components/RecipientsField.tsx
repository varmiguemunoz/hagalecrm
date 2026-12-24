import type { CrmPerson } from '@hagalecrm/shared'
import type { ReactNode } from 'react'
import { LuCircleAlert } from 'react-icons/lu'
import { OptionSelect } from '@/modules/core/components/form/OptionSelect'
import { useT } from '@/modules/core/lib/i18n'
import { isMissingPeople, toggleRecipient } from '@/modules/notifications/lib/recipients'
import { notificationsMessages } from '@/modules/notifications/messages'
import type { Recipients } from '@/modules/notifications/types/notifications.types'
import { personOptions } from '@/modules/workspaces'

interface RecipientsFieldProps {
  legend: string
  hint: string
  defaultLabel: string
  defaultHint: string
  chosenLabel: string
  chosenHint: string
  value: Recipients
  people: CrmPerson[]
  onChange: (recipients: Recipients) => void
  children?: ReactNode
}

export function RecipientsField(props: RecipientsFieldProps) {
  const { legend, hint, defaultLabel, defaultHint, chosenLabel, chosenHint, value, people, onChange, children } = props
  const t = useT(notificationsMessages)
  const isCustom = value !== null
  const options = [
    { value: 'default' as const, title: defaultLabel, description: defaultHint },
    { value: 'custom' as const, title: chosenLabel, description: chosenHint },
  ]

  return (
    <div className="flex flex-col gap-3">
      <OptionSelect
        label={legend}
        hint={hint}
        options={options}
        value={isCustom ? 'custom' : 'default'}
        onChange={(choice) => onChange(choice === 'custom' ? (value ?? []) : null)}
      />
      {children}
      {isCustom && (
        <fieldset className="flex flex-col gap-2 rounded-ui border border-line bg-surface px-4 py-3">
          <legend className="sr-only">{chosenLabel}</legend>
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
        </fieldset>
      )}
      {isMissingPeople(value) && (
        <p className="flex items-start gap-1.5 text-sm text-danger">
          <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('pickSomeone')}
        </p>
      )}
    </div>
  )
}

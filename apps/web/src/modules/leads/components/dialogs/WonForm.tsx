import type { Lead } from '@hagalecrm/shared'
import { type FormEvent, useState } from 'react'
import { LuTrophy } from 'react-icons/lu'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { centsToText, textToCents } from '@/modules/leads/lib/amount'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface WonFormProps {
  lead: Lead
  onConfirm: (valueCents: number | null) => void
  onClose: () => void
}

export function WonForm({ lead, onConfirm, onClose }: WonFormProps) {
  const t = useT(pipelineMessages)
  const [value, setValue] = useState(centsToText(lead.valueCents))
  const [error, setError] = useState<string>()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const cents = textToCents(value)
    if (cents === undefined) {
      setError(t('wonValueHint', { currency: lead.currency }))
      return
    }
    onConfirm(cents)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-muted">{t('wonBody')}</p>
      <TextField
        label={t('wonValue')}
        inputMode="decimal"
        autoFocus
        value={value}
        hint={error ? undefined : t('wonValueHint', { currency: lead.currency })}
        error={error}
        onChange={(event) => setValue(event.target.value)}
      />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button type="submit" icon={<LuTrophy aria-hidden />}>
          {t('markWon')}
        </Button>
      </div>
    </form>
  )
}

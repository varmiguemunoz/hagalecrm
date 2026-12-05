import type { Lead } from '@hagalecrm/shared'
import { type FormEvent, useState } from 'react'
import { LuTrophy } from 'react-icons/lu'
import { Modal } from '@/modules/core/components/Modal'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

const CENTS_PER_UNIT = 100
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

function centsToText(cents: number | null) {
  return cents === null ? '' : String(cents / CENTS_PER_UNIT)
}

function textToCents(text: string) {
  const clean = text.trim().replaceAll(',', '')
  if (clean === '') return null
  return AMOUNT_PATTERN.test(clean) ? Math.round(Number(clean) * CENTS_PER_UNIT) : undefined
}

interface WonDialogProps {
  lead: Lead | null
  onConfirm: (valueCents: number | null) => void
  onClose: () => void
}

export function WonDialog({ lead, onConfirm, onClose }: WonDialogProps) {
  const t = useT(pipelineMessages)

  return (
    <Modal isOpen={lead !== null} onClose={onClose} title={t('wonTitle', { name: lead?.name ?? '' })}>
      {lead && <WonForm key={lead.id} lead={lead} onConfirm={onConfirm} onClose={onClose} />}
    </Modal>
  )
}

function WonForm({ lead, onConfirm, onClose }: { lead: Lead } & Omit<WonDialogProps, 'lead'>) {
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

import { type DiscardCategory, discardCategorySchema, type Lead } from '@hagalecrm/shared'
import { type FormEvent, useState } from 'react'
import { Modal } from '@/modules/core/components/Modal'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextAreaField } from '@/modules/core/components/form/TextAreaField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { useDiscardLead } from '@/modules/leads/hooks/leads.mutations'
import { leadsMessages } from '@/modules/leads/messages'

interface DiscardLeadDialogProps {
  crmId: string
  lead: Lead
  isOpen: boolean
  onClose: () => void
}

export function DiscardLeadDialog({ crmId, lead, isOpen, onClose }: DiscardLeadDialogProps) {
  const t = useT(leadsMessages)
  const discardLead = useDiscardLead(crmId, lead.id)
  const [category, setCategory] = useState<DiscardCategory>('not_interested')
  const [reason, setReason] = useState('')

  const categoryOptions = discardCategorySchema.options.map((option) => ({ value: option, label: t(option) }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    discardLead.mutate({ category, reason: reason.trim() || null }, { onSuccess: onClose })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('discardTitle', { name: lead.name })}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <p className="text-muted">{t('discardBody')}</p>
        <SelectField
          label={t('discardCategory')}
          options={categoryOptions}
          value={category}
          onChange={(event) => setCategory(discardCategorySchema.parse(event.target.value))}
        />
        <TextAreaField
          label={t('discardReason')}
          hint={t('discardReasonHint')}
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button type="submit" variant="danger" isLoading={discardLead.isPending}>
            {t('discard')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

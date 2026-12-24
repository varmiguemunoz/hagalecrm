import type { Lead, Stage } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuSave, LuX } from 'react-icons/lu'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { AttributeFields } from '@/modules/leads/components/lead-form/AttributeFields'
import { LeadSaveError } from '@/modules/leads/components/lead-form/LeadSaveError'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadFormDefaults, leadFormSchema, toLeadFields } from '@/modules/leads/lib/lead-form'
import { leadsMessages } from '@/modules/leads/messages'
import type { LeadFormInput, LeadFormValues } from '@/modules/leads/types/leads.types'
import { useSaveLead } from '@/modules/leads/hooks/useSaveLead'
import { personOptions } from '@/modules/workspaces'

interface LeadFormPanelProps {
  crmId: string
  lead: Lead | null
  title: string
  stages?: Stage[]
  onClose: () => void
}

export function LeadFormPanel({ crmId, lead, title, stages, onClose }: LeadFormPanelProps) {
  const t = useT(leadsMessages)
  const { people } = useCrmDirectory(crmId)
  const { save, isSaving, error } = useSaveLead(crmId, lead)
  const { register, control, handleSubmit, formState } = useForm<LeadFormInput, unknown, LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: leadFormDefaults(lead, stages?.[0]?.id),
  })
  const { errors } = formState

  const currencyOptions = [
    { value: 'USD', label: t('usd') },
    { value: 'COP', label: t('cop') },
    { value: 'MXN', label: t('mxn') },
  ]
  const ownerOptions = [{ value: '', label: t('unassigned') }, ...personOptions(people)]
  const stageOptions = (stages ?? []).map((stage) => ({ value: stage.id, label: stage.name }))
  const submit = (values: LeadFormValues) => save(toLeadFields(values), onClose)

  return (
    <div className="flex h-full flex-col border-l border-line bg-surface">
      <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 className="title-display text-section-title">{title}</h2>
        <Button variant="ghost" size="sm" aria-label={t('close')} icon={<LuX aria-hidden />} onClick={onClose} />
      </header>

      <form noValidate onSubmit={handleSubmit(submit)} className="flex min-h-0 flex-1 flex-col">
        <div className="grid flex-1 content-start gap-5 overflow-y-auto px-6 py-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField label={t('name')} required autoComplete="off" error={errors.name?.message} {...register('name')} />
          </div>
          <TextField label={t('phone')} type="tel" autoComplete="off" error={errors.phone?.message} {...register('phone')} />
          <TextField label={t('email')} type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
          <TextField label={t('company')} autoComplete="off" error={errors.company?.message} {...register('company')} />
          <TextField label={t('city')} autoComplete="off" error={errors.city?.message} {...register('city')} />
          <TextField label={t('source')} hint={t('sourceHint')} error={errors.source?.message} {...register('source')} />
          <TextField label={t('campaign')} error={errors.campaign?.message} {...register('campaign')} />
          <TextField label={t('value')} inputMode="decimal" hint={t('valueHint')} error={errors.value?.message} {...register('value')} />
          <SelectField label={t('currency')} options={currencyOptions} {...register('currency')} />
          {stageOptions.length > 0 && !lead && (
            <div className="sm:col-span-2">
              <SelectField label={t('stage')} options={stageOptions} {...register('stageId')} />
            </div>
          )}
          <div className="sm:col-span-2">
            <SelectField label={t('owner')} options={ownerOptions} {...register('ownerId')} />
          </div>
          <div className="sm:col-span-2">
            <AttributeFields control={control} register={register} />
          </div>
        </div>

        <footer className="flex flex-col gap-3 border-t border-line px-6 py-4">
          <LeadSaveError crmId={crmId} error={error} onOpenExisting={onClose} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" icon={<LuSave aria-hidden />} isLoading={isSaving}>
              {lead ? t('saveLead') : t('createLead')}
            </Button>
            <Button variant="ghost" onClick={onClose}>
              {t('cancel')}
            </Button>
          </div>
        </footer>
      </form>
    </div>
  )
}

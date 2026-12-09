import type { CrmAgreement, SavedCrmAgreement } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuSave } from 'react-icons/lu'
import { agreementFormDefaults, agreementFormSchema, toCrmAgreement, today } from '@/modules/agency-crms/lib/agreement-form'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import type { AgreementFormInput, AgreementFormValues } from '@/modules/agency-crms/types/agency-crms.types'

interface AgreementFormProps {
  agreement: SavedCrmAgreement | null
  cancelPath: string
  isSaving: boolean
  failureMessage?: string
  onSave: (agreement: CrmAgreement) => void
}

const BILLING_DAYS = Array.from({ length: 28 }, (_, index) => String(index + 1))

export function AgreementForm({ agreement, cancelPath, isSaving, failureMessage, onSave }: AgreementFormProps) {
  const t = useT(agencyCrmsMessages)
  const { register, handleSubmit, formState } = useForm<AgreementFormInput, unknown, AgreementFormValues>({
    resolver: zodResolver(agreementFormSchema),
    defaultValues: agreementFormDefaults(agreement, today()),
  })
  const { errors } = formState

  const currencyOptions = [
    { value: 'USD', label: t('usd') },
    { value: 'COP', label: t('cop') },
    { value: 'MXN', label: t('mxn') },
  ]
  const billingDayOptions = BILLING_DAYS.map((day) => ({ value: day, label: day }))
  const save = (values: AgreementFormValues) => onSave(toCrmAgreement(values, agreement?.addOns ?? []))

  return (
    <form noValidate onSubmit={handleSubmit(save)} className="grid max-w-2xl gap-5 sm:grid-cols-2">
      <TextField
        label={t('guaranteedLeads')}
        required
        inputMode="numeric"
        error={errors.guaranteedLeadsPerMonth?.message}
        {...register('guaranteedLeadsPerMonth')}
      />
      <SelectField label={t('currency')} required options={currencyOptions} error={errors.currency?.message} {...register('currency')} />
      <TextField
        label={t('estimatedMin')}
        inputMode="numeric"
        hint={t('estimateHint')}
        error={errors.estimatedLeadsMin?.message}
        {...register('estimatedLeadsMin')}
      />
      <TextField
        label={t('estimatedMax')}
        inputMode="numeric"
        error={errors.estimatedLeadsMax?.message}
        {...register('estimatedLeadsMax')}
      />
      <TextField
        label={t('monthlyPrice')}
        required
        inputMode="decimal"
        hint={t('amountHint')}
        error={errors.monthlyPrice?.message}
        {...register('monthlyPrice')}
      />
      <TextField
        label={t('adSpend')}
        required
        inputMode="decimal"
        hint={t('amountHint')}
        error={errors.adSpend?.message}
        {...register('adSpend')}
      />
      <TextField label={t('startsOn')} required type="date" error={errors.startsOn?.message} {...register('startsOn')} />
      <SelectField
        label={t('billingDay')}
        required
        options={billingDayOptions}
        hint={t('billingDayHint')}
        error={errors.billingDay?.message}
        {...register('billingDay')}
      />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormError message={failureMessage} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" icon={<LuSave aria-hidden />} isLoading={isSaving}>
            {t('saveAgreement')}
          </Button>
          <ButtonLink to={cancelPath} variant="ghost">
            {t('cancel')}
          </ButtonLink>
        </div>
      </div>
    </form>
  )
}

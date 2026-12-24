import { CRM_TYPES, DEFAULT_CRM_TYPE } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { LuArrowLeft } from 'react-icons/lu'
import { FormError } from '@/modules/core/components/form/FormError'
import { TextField } from '@/modules/core/components/form/TextField'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { useCreateFailureMessage, useCreateWorkspace } from '@/modules/onboarding/hooks/useCreateWorkspace'
import { onboardingMessages } from '@/modules/onboarding/messages'
import { onboardingService } from '@/modules/onboarding/services/onboarding.service'
import { CrmTypeField, PipelineTemplateField } from '@/modules/pipelines'
import { crmFormSchema } from '@/modules/onboarding/lib/crm-form'
import type { CrmForm } from '@/modules/onboarding/types/onboarding.types'

export function CrmOnboardingForm({ onBack }: { onBack: () => void }) {
  const t = useT(onboardingMessages)
  const { locale } = useLocale()
  const createCrm = useCreateWorkspace(onboardingService.createCrm, t('crmCreated'))
  const failureMessage = useCreateFailureMessage(createCrm.error)
  const { register, handleSubmit, formState, setValue, control } = useForm<CrmForm>({
    resolver: zodResolver(crmFormSchema),
    defaultValues: { name: '', crmType: DEFAULT_CRM_TYPE, pipelineTemplate: CRM_TYPES[DEFAULT_CRM_TYPE].pipelineTemplate },
  })

  const submit = (crm: CrmForm) => createCrm.mutate({ ...crm, language: locale })

  return (
    <>
      <PageHeader title={t('crmTitle')} description={t('crmDescription')} />
      <form noValidate onSubmit={handleSubmit(submit)} className="flex max-w-2xl flex-col gap-6">
        <div className="max-w-md">
          <TextField
            label={t('crmName')}
            required
            autoFocus
            autoComplete="organization"
            error={formState.errors.name?.message}
            {...register('name')}
          />
        </div>
        <Controller
          control={control}
          name="crmType"
          render={({ field }) => (
            <CrmTypeField
              value={field.value}
              onChange={(crmType) => {
                field.onChange(crmType)
                setValue('pipelineTemplate', CRM_TYPES[crmType].pipelineTemplate)
              }}
              error={formState.errors.crmType?.message}
            />
          )}
        />
        <PipelineTemplateField registration={register('pipelineTemplate')} error={formState.errors.pipelineTemplate?.message} />
        <FormError message={failureMessage} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={createCrm.isPending}>
            {t('createCrm')}
          </Button>
          <Button variant="ghost" icon={<LuArrowLeft aria-hidden />} onClick={onBack} disabled={createCrm.isPending}>
            {t('back')}
          </Button>
        </div>
      </form>
    </>
  )
}

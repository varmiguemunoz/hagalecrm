import { type AgencyCrmDetail, CRM_TYPES, DEFAULT_CRM_TYPE } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useCreateAgencyCrm } from '@/modules/agency-crms/hooks/agency-crm.mutations'
import { agencyCrmAgreementPath, agencyCrmPath, agencyCrmsPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { FormError } from '@/modules/core/components/form/FormError'
import { TextField } from '@/modules/core/components/form/TextField'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { CrmTypeField, PipelineTemplateField } from '@/modules/pipelines'
import { useCurrentWorkspace } from '@/modules/workspaces'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import { newCrmSchema } from '@/modules/agency-crms/lib/new-crm-form'
import type { NewCrmForm } from '@/modules/agency-crms/types/agency-crms.types'

export function NewAgencyCrmPage() {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const agency = useCurrentWorkspace()
  const navigate = useNavigate()
  const createCrm = useCreateAgencyCrm(agency.id)
  const [createdCrm, setCreatedCrm] = useState<AgencyCrmDetail | null>(null)
  const { register, handleSubmit, formState, setValue, control } = useForm<NewCrmForm>({
    resolver: zodResolver(newCrmSchema),
    defaultValues: { name: '', crmType: DEFAULT_CRM_TYPE, pipelineTemplate: CRM_TYPES[DEFAULT_CRM_TYPE].pipelineTemplate },
  })

  const create = (crm: NewCrmForm) => createCrm.mutate({ ...crm, language: locale, agreement: null }, { onSuccess: setCreatedCrm })
  const openCreatedCrm = (withAgreement: boolean) => {
    if (!createdCrm) return
    const path = withAgreement ? agencyCrmAgreementPath : agencyCrmPath
    void navigate(path(agency.id, createdCrm.id))
  }

  return (
    <>
      <PageHeader title={t('newTitle')} description={t('newDescription')} />
      <form noValidate onSubmit={handleSubmit(create)} className="flex max-w-2xl flex-col gap-6">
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
        <FormError message={createCrm.isError ? t('createFailed') : undefined} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={createCrm.isPending}>
            {t('createCrm')}
          </Button>
          <ButtonLink to={agencyCrmsPath(agency.id)} variant="ghost">
            {t('cancel')}
          </ButtonLink>
        </div>
      </form>
      <ConfirmDialog
        isOpen={createdCrm !== null}
        title={t('agreementPromptTitle', { name: createdCrm?.name ?? '' })}
        body={t('agreementPromptBody')}
        confirmLabel={t('addAgreement')}
        cancelLabel={t('skipAgreement')}
        onConfirm={() => openCreatedCrm(true)}
        onClose={() => openCreatedCrm(false)}
      />
    </>
  )
}

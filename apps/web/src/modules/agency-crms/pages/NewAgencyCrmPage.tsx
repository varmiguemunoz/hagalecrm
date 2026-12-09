import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useCreateAgencyCrm } from '@/modules/agency-crms/hooks/agency-crm.mutations'
import { agencyCrmsPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { FormError } from '@/modules/core/components/form/FormError'
import { TextField } from '@/modules/core/components/form/TextField'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { PipelineTemplateField } from '@/modules/pipelines'
import { useCurrentWorkspace } from '@/modules/workspaces'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import { newCrmSchema } from '@/modules/agency-crms/lib/new-crm-form'
import type { NewCrmForm } from '@/modules/agency-crms/types/agency-crms.types'

export function NewAgencyCrmPage() {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const agency = useCurrentWorkspace()
  const createCrm = useCreateAgencyCrm(agency.id)
  const { register, handleSubmit, formState } = useForm<NewCrmForm>({ resolver: zodResolver(newCrmSchema), defaultValues: { name: '' } })

  const create = (crm: NewCrmForm) => createCrm.mutate({ ...crm, language: locale, agreement: null })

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
    </>
  )
}

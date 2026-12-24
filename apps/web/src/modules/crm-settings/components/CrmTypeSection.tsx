import { type ChangeCrmType, changeCrmTypeSchema, DEFAULT_CRM_TYPE } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { LuSave } from 'react-icons/lu'
import { toast } from 'sonner'
import { FormError } from '@/modules/core/components/form/FormError'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { crmSettingsService } from '@/modules/crm-settings/services/crm-settings.service'
import { CrmTypeField } from '@/modules/pipelines'
import { refreshCrmWorkspace, useCurrentWorkspace } from '@/modules/workspaces'

export function CrmTypeSection() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()
  const { control, handleSubmit, formState, reset } = useForm<ChangeCrmType>({
    resolver: zodResolver(changeCrmTypeSchema),
    defaultValues: { crmType: crm.crmType ?? DEFAULT_CRM_TYPE },
  })

  const changeType = useMutation({
    mutationFn: ({ crmType }: ChangeCrmType) => crmSettingsService.changeType(crm.id, crmType),
    onSuccess: async (updated) => {
      await refreshCrmWorkspace(crm.id)
      reset({ crmType: updated.crmType })
      toast.success(t('typeChanged'))
    },
  })

  return (
    <SettingsSection title={t('typeTitle')} description={t('typeBody')}>
      <form noValidate onSubmit={handleSubmit((values) => changeType.mutate(values))} className="flex flex-col gap-4">
        <Controller
          control={control}
          name="crmType"
          render={({ field }) => <CrmTypeField value={field.value} onChange={field.onChange} error={formState.errors.crmType?.message} />}
        />
        <FormError message={changeType.isError ? t('typeFailed') : undefined} />
        <Button
          type="submit"
          variant="secondary"
          className="self-start"
          icon={<LuSave aria-hidden />}
          isLoading={changeType.isPending}
          disabled={!formState.isDirty}
        >
          {t('saveType')}
        </Button>
      </form>
    </SettingsSection>
  )
}

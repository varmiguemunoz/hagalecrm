import { type ConvertToAgency, convertToAgencySchema } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { LuBriefcase } from 'react-icons/lu'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { FormError } from '@/modules/core/components/form/FormError'
import { TextField } from '@/modules/core/components/form/TextField'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { crmSettingsService } from '@/modules/crm-settings/services/crm-settings.service'
import { refreshMyWorkspaces, useCurrentWorkspace, workspacePath } from '@/modules/workspaces'

export function ConvertToAgencySection() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()
  const navigate = useNavigate()
  const [pendingAgency, setPendingAgency] = useState<ConvertToAgency | null>(null)
  const { register, handleSubmit, formState } = useForm<ConvertToAgency>({
    resolver: zodResolver(convertToAgencySchema),
    defaultValues: { name: '' },
  })

  const convert = useMutation({
    mutationFn: (agency: ConvertToAgency) => crmSettingsService.convertToAgency(crm.id, agency),
    onSuccess: async (agency, { name }) => {
      await refreshMyWorkspaces()
      toast.success(t('converted', { name }))
      await navigate(workspacePath(agency), { replace: true })
    },
  })

  const confirm = () => {
    if (pendingAgency) convert.mutate(pendingAgency)
    setPendingAgency(null)
  }

  return (
    <SettingsSection title={t('convertTitle')} description={t('convertBody')}>
      <form noValidate onSubmit={handleSubmit(setPendingAgency)} className="flex flex-col gap-4">
        <div className="max-w-md">
          <TextField
            label={t('agencyName')}
            required
            autoComplete="organization"
            error={formState.errors.name?.message}
            {...register('name')}
          />
        </div>
        <FormError message={convert.isError ? t('convertFailed') : undefined} />
        <Button type="submit" variant="secondary" className="self-start" icon={<LuBriefcase aria-hidden />} isLoading={convert.isPending}>
          {t('convert')}
        </Button>
      </form>
      <ConfirmDialog
        isOpen={pendingAgency !== null}
        title={t('confirmTitle', { name: pendingAgency?.name ?? '' })}
        body={t('confirmBody')}
        confirmLabel={t('convert')}
        onConfirm={confirm}
        onClose={() => setPendingAgency(null)}
      />
    </SettingsSection>
  )
}

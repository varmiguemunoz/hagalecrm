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
    <section aria-labelledby="convert-title" className="flex max-w-2xl flex-col gap-4 rounded-ui border border-line p-6">
      <div className="flex flex-col gap-2">
        <h2 id="convert-title" className="title-display text-section-title">
          {t('convertTitle')}
        </h2>
        <p className="text-sm text-muted">{t('convertBody')}</p>
      </div>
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
        <div>
          <Button type="submit" variant="secondary" icon={<LuBriefcase aria-hidden />} isLoading={convert.isPending}>
            {t('convert')}
          </Button>
        </div>
      </form>
      <ConfirmDialog
        isOpen={pendingAgency !== null}
        title={t('confirmTitle', { name: pendingAgency?.name ?? '' })}
        body={t('confirmBody')}
        confirmLabel={t('convert')}
        onConfirm={confirm}
        onClose={() => setPendingAgency(null)}
      />
    </section>
  )
}

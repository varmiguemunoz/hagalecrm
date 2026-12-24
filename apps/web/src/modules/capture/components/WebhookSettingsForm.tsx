import { type WebhookSettings, type WebhookSettingsInput, webhookSettingsSchema } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { LuSave } from 'react-icons/lu'
import { useSaveWebhookSettings } from '@/modules/capture/hooks/capture.mutations'
import { captureMessages } from '@/modules/capture/messages'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { crmPeopleQuery, personOptions } from '@/modules/workspaces'

const NO_OWNER = ''

export function WebhookSettingsForm({ crmId, settings }: { crmId: string; settings: WebhookSettings }) {
  const t = useT(captureMessages)
  const people = useQuery(crmPeopleQuery(crmId)).data ?? []
  const saveSettings = useSaveWebhookSettings(crmId)
  const { register, handleSubmit, formState, reset } = useForm<WebhookSettingsInput, unknown, WebhookSettings>({
    resolver: zodResolver(webhookSettingsSchema),
    defaultValues: settings,
  })

  const ownerOptions = [{ value: NO_OWNER, label: t('noDefaultOwner') }, ...personOptions(people)]
  const ownerField = register('defaultOwnerId', { setValueAs: (value: string) => value || null })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => saveSettings.mutate(values, { onSuccess: () => reset(values) }))}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <SelectField label={t('defaultOwner')} options={ownerOptions} {...ownerField} />
        </div>
        <Button
          type="submit"
          variant="secondary"
          icon={<LuSave aria-hidden />}
          isLoading={saveSettings.isPending}
          disabled={!formState.isDirty}
        >
          {t('saveSettings')}
        </Button>
      </div>
      <p className="text-sm text-muted">{t('defaultOwnerHint')}</p>
      <FormError message={saveSettings.isError ? t('settingsFailed') : undefined} />
    </form>
  )
}

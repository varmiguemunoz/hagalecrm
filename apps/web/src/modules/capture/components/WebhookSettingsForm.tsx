import { type WebhookSettings, type WebhookSettingsInput, webhookSettingsSchema } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { LuSave } from 'react-icons/lu'
import { useSaveWebhookSettings } from '@/modules/capture/hooks/capture.mutations'
import { captureMessages } from '@/modules/capture/messages'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { crmPeopleQuery } from '@/modules/workspaces'

const NO_OWNER = ''

export function WebhookSettingsForm({ crmId, settings }: { crmId: string; settings: WebhookSettings }) {
  const t = useT(captureMessages)
  const people = useQuery(crmPeopleQuery(crmId)).data ?? []
  const saveSettings = useSaveWebhookSettings(crmId)
  const { register, handleSubmit, formState } = useForm<WebhookSettingsInput, unknown, WebhookSettings>({
    resolver: zodResolver(webhookSettingsSchema),
    defaultValues: settings,
  })

  const ownerOptions = [
    { value: NO_OWNER, label: t('noDefaultOwner') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]
  const ownerField = register('defaultOwnerId', { setValueAs: (value: string) => value || null })

  return (
    <form noValidate onSubmit={handleSubmit((values) => saveSettings.mutate(values))} className="flex flex-col gap-5">
      <div>
        <h3 className="font-semibold">{t('webhookSettingsTitle')}</h3>
        <p className="mt-1 text-sm text-muted">{t('webhookSettingsBody')}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField label={t('defaultOwner')} hint={t('defaultOwnerHint')} options={ownerOptions} {...ownerField} />
        <TextField
          label={t('defaultSource')}
          autoComplete="off"
          error={formState.errors.defaultSource?.message}
          {...register('defaultSource')}
        />
        <TextField
          label={t('defaultCampaign')}
          autoComplete="off"
          error={formState.errors.defaultCampaign?.message}
          {...register('defaultCampaign')}
        />
      </div>
      <FormError message={saveSettings.isError ? t('settingsFailed') : undefined} />
      <Button type="submit" variant="secondary" className="self-start" icon={<LuSave aria-hidden />} isLoading={saveSettings.isPending}>
        {t('saveSettings')}
      </Button>
    </form>
  )
}

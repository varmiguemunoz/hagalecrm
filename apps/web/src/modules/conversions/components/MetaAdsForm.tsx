import type { MetaConversionsStatus, SaveMetaConversions } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuSave, LuX } from 'react-icons/lu'
import { useConnectMeta } from '@/modules/conversions/hooks/conversions.mutations'
import { metaConversionsFormSchema } from '@/modules/conversions/lib/meta-conversions-form'
import { conversionsMessages } from '@/modules/conversions/messages'
import type { MetaConversionsFormInput } from '@/modules/conversions/types/conversions.types'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'

interface MetaAdsFormProps {
  crmId: string
  status: MetaConversionsStatus
  onSaved: () => void
  onCancel?: () => void
}

export function MetaAdsForm({ crmId, status, onSaved, onCancel }: MetaAdsFormProps) {
  const t = useT(conversionsMessages)
  const connect = useConnectMeta(crmId)
  const { register, handleSubmit, formState } = useForm<MetaConversionsFormInput, unknown, SaveMetaConversions>({
    resolver: zodResolver(metaConversionsFormSchema),
    defaultValues: { pixelId: status.pixelId ?? '', accessToken: '', testEventCode: status.testEventCode ?? '' },
  })
  const { errors } = formState

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => connect.mutate(values, { onSuccess: onSaved }))}
      className="flex max-w-md flex-col gap-4"
    >
      <TextField
        label={t('pixelId')}
        inputMode="numeric"
        autoComplete="off"
        error={errors.pixelId && t('pixelIdInvalid')}
        {...register('pixelId')}
      />
      <TextField
        label={t('accessToken')}
        type="password"
        autoComplete="off"
        error={errors.accessToken?.message}
        {...register('accessToken')}
      />
      <TextField
        label={t('testEventCode')}
        hint={t('testEventCodeHint')}
        autoComplete="off"
        error={errors.testEventCode?.message}
        {...register('testEventCode')}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" icon={<LuSave aria-hidden />} isLoading={connect.isPending}>
          {t(status.isConnected ? 'saveToken' : 'connect')}
        </Button>
        {onCancel && (
          <Button variant="ghost" icon={<LuX aria-hidden />} onClick={onCancel} disabled={connect.isPending}>
            {t('cancel')}
          </Button>
        )}
      </div>
    </form>
  )
}

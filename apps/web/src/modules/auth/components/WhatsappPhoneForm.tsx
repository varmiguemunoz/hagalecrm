import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuCheck } from 'react-icons/lu'
import { toast } from 'sonner'
import { useSaveMyPhone } from '@/modules/auth/hooks/auth.mutations'
import { whatsappPhoneFormSchema } from '@/modules/auth/lib/whatsapp-phone-form'
import { authMessages } from '@/modules/auth/messages'
import type { WhatsappPhoneFormInput, WhatsappPhoneFormValues } from '@/modules/auth/types/auth.types'
import { FormError } from '@/modules/core/components/form/FormError'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

interface WhatsappPhoneFormProps {
  phone: string | null
  onDone: () => void
}

export function WhatsappPhoneForm({ phone, onDone }: WhatsappPhoneFormProps) {
  const t = useT(authMessages)
  const tc = useT(coreMessages)
  const savePhone = useSaveMyPhone()
  const isRemoving = savePhone.isPending && savePhone.variables === null
  const isSaving = savePhone.isPending && !isRemoving
  const { register, handleSubmit, formState } = useForm<WhatsappPhoneFormInput, unknown, WhatsappPhoneFormValues>({
    resolver: zodResolver(whatsappPhoneFormSchema),
    defaultValues: { phone: phone ?? '' },
  })

  const save = ({ phone: newPhone }: WhatsappPhoneFormValues) =>
    savePhone.mutate(newPhone, {
      onSuccess: () => {
        toast.success(t('phoneSaved', { phone: newPhone }))
        onDone()
      },
    })

  const remove = () =>
    savePhone.mutate(null, {
      onSuccess: () => {
        toast.success(t('phoneRemoved'))
        onDone()
      },
    })

  return (
    <form noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-5">
      <TextField
        label={t('phoneLabel')}
        hint={t('phoneHint')}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        data-autofocus
        error={formState.errors.phone?.message}
        {...register('phone')}
      />
      <FormError message={savePhone.isError ? t('phoneSaveFailed') : undefined} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onDone} disabled={savePhone.isPending}>
          {tc('cancel')}
        </Button>
        <Button type="submit" icon={<LuCheck aria-hidden />} isLoading={isSaving} disabled={isRemoving}>
          {t('savePhone')}
        </Button>
      </div>
      {phone && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-muted">
          {t('removePhoneHint')}
          <Button variant="ghost" size="sm" onClick={remove} isLoading={isRemoving} disabled={isSaving}>
            {t('removePhone')}
          </Button>
        </div>
      )}
    </form>
  )
}

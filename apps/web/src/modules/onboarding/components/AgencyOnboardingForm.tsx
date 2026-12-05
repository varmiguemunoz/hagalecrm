import { type CreateAgency, createAgencySchema } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuArrowLeft } from 'react-icons/lu'
import { FormError } from '@/modules/core/components/form/FormError'
import { TextField } from '@/modules/core/components/form/TextField'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { useCreateFailureMessage, useCreateWorkspace } from '@/modules/onboarding/hooks/useCreateWorkspace'
import { onboardingMessages } from '@/modules/onboarding/messages'
import { onboardingService } from '@/modules/onboarding/services/onboarding.service'

export function AgencyOnboardingForm({ onBack }: { onBack: () => void }) {
  const t = useT(onboardingMessages)
  const createAgency = useCreateWorkspace(onboardingService.createAgency, t('agencyCreated'))
  const failureMessage = useCreateFailureMessage(createAgency.error)
  const { register, handleSubmit, formState } = useForm<CreateAgency>({
    resolver: zodResolver(createAgencySchema),
    defaultValues: { name: '' },
  })

  return (
    <>
      <PageHeader title={t('agencyTitle')} description={t('agencyDescription')} />
      <form noValidate onSubmit={handleSubmit((agency) => createAgency.mutate(agency))} className="flex max-w-md flex-col gap-5">
        <TextField
          label={t('agencyName')}
          required
          autoFocus
          autoComplete="organization"
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <FormError message={failureMessage} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={createAgency.isPending}>
            {t('createAgency')}
          </Button>
          <Button variant="ghost" icon={<LuArrowLeft aria-hidden />} onClick={onBack} disabled={createAgency.isPending}>
            {t('back')}
          </Button>
        </div>
      </form>
    </>
  )
}

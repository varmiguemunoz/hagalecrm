import { inviteMemberSchema, type WorkspaceRef } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LuSend } from 'react-icons/lu'
import type { z } from 'zod'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { useInviteMember } from '@/modules/team/hooks/team.mutations'
import { useTeamErrorMessage } from '@/modules/team/hooks/useTeamErrorMessage'
import { teamMessages } from '@/modules/team/messages'

const inviteFormSchema = inviteMemberSchema.omit({ language: true })
type InviteFormValues = z.infer<typeof inviteFormSchema>

interface InviteFormProps {
  workspace: WorkspaceRef
  roles: InviteFormValues['role'][]
}

export function InviteForm({ workspace, roles }: InviteFormProps) {
  const t = useT(teamMessages)
  const { locale } = useLocale()
  const inviteMember = useInviteMember(workspace)
  const errorMessage = useTeamErrorMessage()
  const { register, handleSubmit, reset, formState } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { email: '', role: roles[roles.length - 1] },
  })

  const roleOptions = roles.map((role) => ({ value: role, label: t(role) }))
  const invite = (values: InviteFormValues) =>
    inviteMember.mutate({ ...values, language: locale }, { onSuccess: () => reset({ email: '', role: values.role }) })

  return (
    <section aria-labelledby="invite-title" className="flex flex-col gap-4">
      <h2 id="invite-title" className="title-display text-section-title">
        {t('inviteTitle')}
      </h2>
      <form noValidate onSubmit={handleSubmit(invite)} className="grid max-w-3xl items-start gap-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
        <TextField
          label={t('email')}
          type="email"
          required
          autoComplete="off"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <SelectField label={t('role')} required options={roleOptions} error={formState.errors.role?.message} {...register('role')} />
        <Button type="submit" icon={<LuSend aria-hidden />} isLoading={inviteMember.isPending} className="sm:mt-7">
          {t('sendInvitation')}
        </Button>
        <div className="sm:col-span-3">
          <FormError message={inviteMember.isError ? errorMessage(inviteMember.error) : undefined} />
        </div>
      </form>
    </section>
  )
}

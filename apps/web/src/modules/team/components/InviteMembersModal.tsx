import { MAX_INVITATIONS_PER_BATCH, type Role, type WorkspaceRef } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { LuPlus, LuSend } from 'react-icons/lu'
import { FormError } from '@/modules/core/components/form/FormError'
import { Modal } from '@/modules/core/components/Modal'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { useInviteMembers } from '@/modules/team/hooks/team.mutations'
import { useTeamErrorMessage } from '@/modules/team/hooks/useTeamErrorMessage'
import { outcomeOf, outcomesByEmail, rowsLeftToSend } from '@/modules/team/lib/invite-rows'
import { teamMessages } from '@/modules/team/messages'
import { inviteFormSchema } from '@/modules/team/lib/invite-form'
import type { InviteFormValues, RowOutcomes } from '@/modules/team/types/team.types'
import { InviteRow } from '@/modules/team/components/InviteRow'

interface InviteMembersModalProps {
  workspace: WorkspaceRef
  roles: Role[]
  isOpen: boolean
  onClose: () => void
}

export function InviteMembersModal({ workspace, roles, isOpen, onClose }: InviteMembersModalProps) {
  const t = useT(teamMessages)
  const { locale } = useLocale()
  const inviteMembers = useInviteMembers(workspace)
  const errorMessage = useTeamErrorMessage()
  const [outcomes, setOutcomes] = useState<RowOutcomes>({})
  const emptyRow = { email: '', role: roles[roles.length - 1] ?? 'seller' }
  const { register, control, handleSubmit, reset, formState } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { invitations: [emptyRow] },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'invitations' })

  const close = () => {
    reset({ invitations: [emptyRow] })
    setOutcomes({})
    inviteMembers.reset()
    onClose()
  }

  const send = (values: InviteFormValues) =>
    inviteMembers.mutate(
      { ...values, language: locale },
      {
        onSuccess: (results) => {
          const nextOutcomes = outcomesByEmail(results)
          const left = rowsLeftToSend(values.invitations, nextOutcomes)
          if (left.length === 0) return close()
          setOutcomes(nextOutcomes)
          reset({ invitations: left })
        },
      },
    )

  const problemOf = (email: string) => {
    const outcome = outcomeOf(outcomes, email)
    if (outcome === 'already_member') return t('alreadyMember')
    if (outcome === 'failed') return t('inviteFailed')
    return undefined
  }

  const listError = formState.errors.invitations?.root?.message ?? formState.errors.invitations?.message
  const requestError = inviteMembers.isError ? errorMessage(inviteMembers.error) : undefined
  const hasLeftovers = Object.keys(outcomes).length > 0

  return (
    <Modal isOpen={isOpen} onClose={close} title={t('inviteMembers')} size="wide">
      <form noValidate onSubmit={handleSubmit(send)} className="flex flex-col gap-5">
        <p className="text-sm text-muted">{t('inviteMembersBody')}</p>
        {hasLeftovers && <FormError message={t('someNotSent')} />}
        <ul className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <InviteRow
              key={field.id}
              index={index}
              roles={roles}
              register={register}
              errors={formState.errors}
              problem={problemOf(field.email)}
              onRemove={fields.length > 1 ? () => remove(index) : undefined}
            />
          ))}
        </ul>
        {fields.length < MAX_INVITATIONS_PER_BATCH && (
          <Button variant="secondary" size="sm" className="self-start" icon={<LuPlus aria-hidden />} onClick={() => append(emptyRow)}>
            {t('addPerson')}
          </Button>
        )}
        <FormError message={listError ?? requestError} />
        <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={close} disabled={inviteMembers.isPending}>
            {t('cancel')}
          </Button>
          <Button type="submit" icon={<LuSend aria-hidden />} isLoading={inviteMembers.isPending}>
            {t('sendInvitations')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

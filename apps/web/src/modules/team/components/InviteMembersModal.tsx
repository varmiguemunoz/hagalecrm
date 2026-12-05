import { inviteMembersSchema, MAX_INVITATIONS_PER_BATCH, type Role, type WorkspaceRef } from '@hagalecrm/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { type FieldErrors, useFieldArray, useForm, type UseFormRegister } from 'react-hook-form'
import { LuPlus, LuSend, LuX } from 'react-icons/lu'
import type { z } from 'zod'
import { controlClasses } from '@/modules/core/components/form/FieldFrame'
import { FormError } from '@/modules/core/components/form/FormError'
import { Modal } from '@/modules/core/components/Modal'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { useInviteMembers } from '@/modules/team/hooks/team.mutations'
import { useTeamErrorMessage } from '@/modules/team/hooks/useTeamErrorMessage'
import { outcomeOf, outcomesByEmail, type RowOutcomes, rowsLeftToSend } from '@/modules/team/lib/invite-rows'
import { teamMessages } from '@/modules/team/messages'

const formSchema = inviteMembersSchema.omit({ language: true })
type InviteFormValues = z.infer<typeof formSchema>

interface InviteMembersModalProps {
  workspace: WorkspaceRef
  roles: Role[]
  isOpen: boolean
  onClose: () => void
}

interface InviteRowProps {
  index: number
  roles: Role[]
  register: UseFormRegister<InviteFormValues>
  errors: FieldErrors<InviteFormValues>
  problem?: string
  onRemove?: () => void
}

function InviteRow({ index, roles, register, errors, problem, onRemove }: InviteRowProps) {
  const t = useT(teamMessages)
  const position = index + 1
  const emailError = errors.invitations?.[index]?.email?.message
  const message = emailError ?? problem

  return (
    <li className="flex flex-col gap-1.5">
      <div className="grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_9rem_2rem]">
        <input
          type="email"
          autoComplete="off"
          placeholder="ana@empresa.com"
          aria-label={t('emailOf', { position })}
          aria-invalid={message ? true : undefined}
          className={cn(controlClasses, 'col-span-2 h-10 sm:col-span-1')}
          {...register(`invitations.${index}.email`)}
        />
        <select aria-label={t('roleOfRow', { position })} className={cn(controlClasses, 'h-10')} {...register(`invitations.${index}.role`)}>
          {roles.map((role) => (
            <option key={role} value={role}>
              {t(role)}
            </option>
          ))}
        </select>
        {onRemove && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('removeRow', { position })}
            icon={<LuX aria-hidden className="size-4" />}
            onClick={onRemove}
          />
        )}
      </div>
      {message && <p className="text-sm text-danger">{message}</p>}
    </li>
  )
}

export function InviteMembersModal({ workspace, roles, isOpen, onClose }: InviteMembersModalProps) {
  const t = useT(teamMessages)
  const { locale } = useLocale()
  const inviteMembers = useInviteMembers(workspace)
  const errorMessage = useTeamErrorMessage()
  const [outcomes, setOutcomes] = useState<RowOutcomes>({})
  const emptyRow = { email: '', role: roles[roles.length - 1] ?? 'seller' }
  const { register, control, handleSubmit, reset, formState } = useForm<InviteFormValues>({
    resolver: zodResolver(formSchema),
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

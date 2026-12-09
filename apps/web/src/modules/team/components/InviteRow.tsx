import type { Role } from '@hagalecrm/shared'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { LuX } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { teamMessages } from '@/modules/team/messages'
import { controlClasses } from '@/modules/core/lib/form-field-classes'
import type { InviteFormValues } from '@/modules/team/types/team.types'

interface InviteRowProps {
  index: number
  roles: Role[]
  register: UseFormRegister<InviteFormValues>
  errors: FieldErrors<InviteFormValues>
  problem?: string
  onRemove?: () => void
}

export function InviteRow({ index, roles, register, errors, problem, onRemove }: InviteRowProps) {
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

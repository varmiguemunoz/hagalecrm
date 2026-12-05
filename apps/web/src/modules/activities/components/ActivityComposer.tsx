import type { CreateActivity, CrmPerson, ManualActivityType } from '@hagalecrm/shared'
import { type FormEvent, useId, useState } from 'react'
import { LuSend } from 'react-icons/lu'
import { useLogActivity } from '@/modules/activities/hooks/activities.mutations'
import { activitiesMessages } from '@/modules/activities/messages'
import { controlClasses } from '@/modules/core/components/form/FieldFrame'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { readApiErrorReason } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { knownAssignee } from '@/modules/activities/lib/assignee'

const TYPES: ManualActivityType[] = ['note', 'call', 'meeting', 'comment', 'task']
const PLACEHOLDERS = {
  note: 'notePlaceholder',
  call: 'callPlaceholder',
  meeting: 'meetingPlaceholder',
  comment: 'commentPlaceholder',
} as const

function tomorrowAtNine() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(9, 0, 0, 0)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T09:00`
}

interface Draft {
  body: string
  title: string
  dueAt: string
  assigneeId: string
}

const emptyDraft = (assigneeId: string): Draft => ({ body: '', title: '', dueAt: tomorrowAtNine(), assigneeId })

function toActivity(type: ManualActivityType, draft: Draft): CreateActivity | null {
  if (type !== 'task') return draft.body.trim() ? { type, title: null, body: draft.body.trim() } : null
  if (!draft.title.trim() || !draft.dueAt) return null
  return {
    type,
    title: draft.title.trim(),
    body: draft.body.trim() || null,
    dueAt: new Date(draft.dueAt).toISOString(),
    assigneeId: draft.assigneeId || null,
  }
}

interface ActivityComposerProps {
  crmId: string
  leadId: string
  people: CrmPerson[]
  currentUserId: string | null
}

export function ActivityComposer({ crmId, leadId, people, currentUserId }: ActivityComposerProps) {
  const t = useT(activitiesMessages)
  const bodyId = useId()
  const logActivity = useLogActivity(crmId, leadId)
  const [type, setType] = useState<ManualActivityType>('note')
  const [draft, setDraft] = useState(() => emptyDraft(currentUserId ?? ''))
  const assigneeId = knownAssignee(people, draft.assigneeId)
  const activity = toActivity(type, { ...draft, assigneeId })
  const isTask = type === 'task'
  const failure = logActivity.isError
    ? readApiErrorReason(logActivity.error) === 'unknown_assignee'
      ? t('unknownAssignee')
      : t('saveFailed')
    : undefined

  const assigneeOptions = [
    { value: '', label: t('unassigned') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]
  const change = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!activity) return
    const sent = draft
    setDraft(emptyDraft(assigneeId))
    logActivity.mutate(activity, { onError: () => setDraft(sent) })
  }

  return (
    <form onSubmit={submit} aria-label={t('composerLabel')} className="flex flex-col gap-3 rounded-ui border border-line bg-surface p-3">
      <div role="radiogroup" aria-label={t('composerLabel')} className="flex flex-wrap gap-1">
        {TYPES.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={type === option}
            onClick={() => setType(option)}
            className={cn(
              'rounded-full px-3 py-1 text-sm font-semibold transition-colors',
              type === option ? 'bg-ink text-paper' : 'text-muted hover:bg-sunken hover:text-ink',
            )}
          >
            {t(option)}
          </button>
        ))}
      </div>

      {isTask && (
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <TextField
            label={t('taskTitle')}
            required
            value={draft.title}
            maxLength={120}
            onChange={(event) => change({ title: event.target.value })}
          />
          <TextField
            label={t('dueAt')}
            required
            type="datetime-local"
            value={draft.dueAt}
            onChange={(event) => change({ dueAt: event.target.value })}
          />
          <div className="sm:col-span-2">
            <SelectField
              label={t('assignee')}
              options={assigneeOptions}
              value={assigneeId}
              onChange={(event) => change({ assigneeId: event.target.value })}
            />
          </div>
        </div>
      )}

      <label htmlFor={bodyId} className={isTask ? 'text-sm font-semibold' : 'sr-only'}>
        {isTask ? t('taskDetails') : t(type)}
      </label>
      <textarea
        id={bodyId}
        rows={isTask ? 2 : 3}
        maxLength={5000}
        value={draft.body}
        placeholder={type === 'task' ? undefined : t(PLACEHOLDERS[type])}
        onChange={(event) => change({ body: event.target.value })}
        className={cn(controlClasses, 'resize-y py-2')}
      />
      <FormError message={failure} />
      <div className="flex justify-end">
        <Button type="submit" icon={<LuSend aria-hidden />} disabled={!activity}>
          {isTask ? t('addTask') : t('save')}
        </Button>
      </div>
    </form>
  )
}

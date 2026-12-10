import type { Activity, CrmPerson } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'
import { LeadPicker } from '@/modules/activities/components/LeadPicker'
import { useCreateTask, useUpdateActivity } from '@/modules/activities/hooks/activities.mutations'
import { draftFromTask, emptyDraft, toTask, toTaskChanges } from '@/modules/activities/lib/activity-draft'
import { knownAssignee } from '@/modules/activities/lib/assignee'
import { activitiesMessages } from '@/modules/activities/messages'
import type { Draft, PickedLead } from '@/modules/activities/types/activities.types'
import { authQueries } from '@/modules/auth'
import { FormError } from '@/modules/core/components/form/FormError'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { TextAreaField } from '@/modules/core/components/form/TextAreaField'
import { TextField } from '@/modules/core/components/form/TextField'
import { Button } from '@/modules/core/design-system/Button'
import { readApiErrorReason } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'

interface TaskFormProps {
  crmId: string
  people: CrmPerson[]
  task?: Activity
  onDone: () => void
}

export function TaskForm({ crmId, people, task, onDone }: TaskFormProps) {
  const t = useT(activitiesMessages)
  const currentUserId = useQuery(authQueries.me()).data?.user.id ?? ''
  const createTask = useCreateTask(crmId)
  const updateActivity = useUpdateActivity(crmId)
  const [draft, setDraft] = useState(() => (task ? draftFromTask(task) : emptyDraft(currentUserId)))
  const [lead, setLead] = useState<PickedLead | null>(null)
  const [leadError, setLeadError] = useState<string>()
  const assigneeId = knownAssignee(people, draft.assigneeId)
  const isSaving = createTask.isPending || updateActivity.isPending
  const failure = createTask.isError
    ? readApiErrorReason(createTask.error) === 'unknown_assignee'
      ? t('unknownAssignee')
      : t('saveFailed')
    : undefined

  const assigneeOptions = [
    { value: '', label: t('unassigned') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]
  const change = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }))

  const pickLead = (picked: PickedLead | null) => {
    setLead(picked)
    setLeadError(undefined)
  }

  const saveChanges = (activity: Activity) => {
    const changes = toTaskChanges({ ...draft, assigneeId })
    if (!changes) return
    updateActivity.mutate(
      { activity, changes },
      {
        onSuccess: () => {
          toast.success(t('taskUpdated'))
          onDone()
        },
      },
    )
  }

  const createNewTask = () => {
    const newTask = toTask({ ...draft, assigneeId })
    if (!newTask) return
    if (!lead) return setLeadError(t('pickLead'))
    createTask.mutate({ leadId: lead.id, task: newTask }, { onSuccess: onDone })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (task) saveChanges(task)
    else createNewTask()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {!task && <LeadPicker crmId={crmId} value={lead} error={leadError} onChange={pickLead} />}
      <TextField
        label={t('taskTitle')}
        required
        value={draft.title}
        maxLength={120}
        onChange={(event) => change({ title: event.target.value })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t('dueAt')}
          required
          type="datetime-local"
          value={draft.dueAt}
          onChange={(event) => change({ dueAt: event.target.value })}
        />
        <SelectField
          label={t('assignee')}
          options={assigneeOptions}
          value={assigneeId}
          onChange={(event) => change({ assigneeId: event.target.value })}
        />
      </div>
      <TextAreaField
        label={t('taskDetails')}
        rows={3}
        maxLength={5000}
        value={draft.body}
        onChange={(event) => change({ body: event.target.value })}
      />
      <FormError message={failure} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onDone} disabled={isSaving}>
          {t('cancel')}
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {task ? t('save') : t('addTask')}
        </Button>
      </div>
    </form>
  )
}

import type { Activity } from '@hagalecrm/shared'
import { type FormEvent, type KeyboardEvent, useId, useState } from 'react'
import { useUpdateActivity } from '@/modules/activities/hooks/activities.mutations'
import { activitiesMessages } from '@/modules/activities/messages'
import { Button } from '@/modules/core/design-system/Button'
import { cn } from '@/modules/core/lib/cn'
import { controlClasses } from '@/modules/core/lib/form-field-classes'
import { useT } from '@/modules/core/lib/i18n'

interface ActivityTextEditorProps {
  crmId: string
  activity: Activity
  onDone: () => void
}

export function ActivityTextEditor({ crmId, activity, onDone }: ActivityTextEditorProps) {
  const t = useT(activitiesMessages)
  const fieldId = useId()
  const updateActivity = useUpdateActivity(crmId)
  const [body, setBody] = useState(activity.body ?? '')
  const text = body.trim()

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!text) return
    if (text !== activity.body) updateActivity.mutate({ activity, changes: { body: text } })
    onDone()
  }

  const cancelOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onDone()
  }

  return (
    <form onSubmit={save} className="mt-1.5 flex flex-col gap-2">
      <label htmlFor={fieldId} className="sr-only">
        {t('editActivity')}
      </label>
      <textarea
        id={fieldId}
        autoFocus
        rows={3}
        maxLength={5000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={cancelOnEscape}
        className={cn(controlClasses, 'field-sizing-content min-h-20 resize-y py-2')}
      />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onDone}>
          {t('cancel')}
        </Button>
        <Button type="submit" size="sm" disabled={!text}>
          {t('save')}
        </Button>
      </div>
    </form>
  )
}

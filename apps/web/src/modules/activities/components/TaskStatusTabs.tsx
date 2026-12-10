import { type TaskStatus, taskStatusSchema } from '@hagalecrm/shared'
import { activitiesMessages } from '@/modules/activities/messages'
import { cn } from '@/modules/core/lib/cn'
import { useT } from '@/modules/core/lib/i18n'

interface TaskStatusTabsProps {
  status: TaskStatus
  onChange: (status: TaskStatus) => void
}

export function TaskStatusTabs({ status, onChange }: TaskStatusTabsProps) {
  const t = useT(activitiesMessages)

  return (
    <nav aria-label={t('tasksTabs')} className="flex gap-1">
      {taskStatusSchema.options.map((option) => (
        <button
          key={option}
          type="button"
          aria-current={status === option ? 'page' : undefined}
          onClick={() => onChange(option)}
          className={cn(
            'rounded-full px-4 py-1.5 text-sm font-semibold transition-colors',
            status === option ? 'bg-ink text-paper' : 'text-muted hover:bg-sunken hover:text-ink',
          )}
        >
          {t(option)}
        </button>
      ))}
    </nav>
  )
}

import { type CrmPerson, MY_TASKS, UNASSIGNED_TASKS } from '@hagalecrm/shared'
import { activitiesMessages } from '@/modules/activities/messages'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'
import { useT } from '@/modules/core/lib/i18n'

interface TaskAssigneeFilterProps {
  value: string
  people: CrmPerson[]
  onChange: (assignee: string) => void
}

export function TaskAssigneeFilter({ value, people, onChange }: TaskAssigneeFilterProps) {
  const t = useT(activitiesMessages)
  const options = [
    { value: '', label: t('assigneeAll') },
    { value: MY_TASKS, label: t('assigneeMe') },
    { value: UNASSIGNED_TASKS, label: t('unassigned') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]

  return <FilterSelect label={t('assigneeFilter')} value={value} options={options} onChange={onChange} />
}

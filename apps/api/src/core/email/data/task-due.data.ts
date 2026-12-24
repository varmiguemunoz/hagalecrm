import { NOTICE_FOOTER } from '@/core/email/data/shared.data'

interface TaskDueData {
  crmName: string
  title: string
  dueAt: string
  link: string
}

const DATE_TIME = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' })

function taskDueContent({ crmName, title, dueAt }: TaskDueData) {
  return {
    subject: `Tarea por vencer: ${title}`,
    intro: `La tarea "${title}" en ${crmName} vence ${DATE_TIME.format(new Date(dueAt))}.`,
    action: 'Ver mis tareas',
    footer: NOTICE_FOOTER,
  }
}

export { type TaskDueData, taskDueContent }

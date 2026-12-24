import { NOTICE_FOOTER, UNKNOWN_ACTOR } from '@/core/email/data/shared.data'

interface TaskAssignedData {
  crmName: string
  actorName: string
  title: string
  link: string
}

function taskAssignedContent({ crmName, actorName, title }: TaskAssignedData) {
  return {
    subject: `Nueva tarea: ${title}`,
    intro: `${actorName || UNKNOWN_ACTOR} te asignó la tarea "${title}" en ${crmName}.`,
    action: 'Ver tarea',
    footer: NOTICE_FOOTER,
  }
}

export { type TaskAssignedData, taskAssignedContent }

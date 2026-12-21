import type { EmailContent } from '@/core/email/email-sender'
import { type NoticeData, noticeEmail } from '@/core/email/templates/notice.template'

const DATE_TIME = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' })

function taskDueEmail(data: NoticeData): EmailContent {
  const due = data.dueAt ? DATE_TIME.format(new Date(data.dueAt)) : ''
  const subject = `Tarea por vencer: ${data.title}`
  const intro = `La tarea "${data.title}" en ${data.crmName ?? ''} vence ${due}.`
  return noticeEmail({ subject, intro, action: 'Ver mis tareas' }, data.link)
}

export { taskDueEmail }

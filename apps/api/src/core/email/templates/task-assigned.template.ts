import type { EmailContent } from '@/core/email/email-sender'
import { actorOf, type NoticeData, noticeEmail } from '@/core/email/templates/notice.template'

function taskAssignedEmail(data: NoticeData): EmailContent {
  const subject = `Nueva tarea: ${data.title}`
  const intro = `${actorOf(data)} te asignó la tarea "${data.title}" en ${data.crmName ?? ''}.`
  return noticeEmail({ subject, intro, action: 'Ver tarea' }, data.link)
}

export { taskAssignedEmail }

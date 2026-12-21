import type { EmailContent } from '@/core/email/email-sender'
import { actorOf, type NoticeData, noticeEmail } from '@/core/email/templates/notice.template'

function leadAssignedEmail(data: NoticeData): EmailContent {
  const subject = `Te asignaron a ${data.leadName}`
  const intro = `${actorOf(data)} te asignó el lead ${data.leadName} en ${data.crmName ?? ''}.`
  return noticeEmail({ subject, intro, action: 'Ver lead' }, data.link)
}

export { leadAssignedEmail }

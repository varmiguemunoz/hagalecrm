import type { EmailContent } from '@/core/email/email-sender'
import { type NoticeData, noticeEmail } from '@/core/email/templates/notice.template'

function newLeadEmail(data: NoticeData): EmailContent {
  const crm = data.crmName ?? ''
  const subject = `Nuevo lead en ${crm}: ${data.leadName}`
  const intro = `Llegó un lead nuevo a ${crm}: ${data.leadName}.`
  return noticeEmail({ subject, intro, action: 'Ver lead' }, data.link)
}

export { newLeadEmail }

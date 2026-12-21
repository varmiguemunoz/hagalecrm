import type { EmailContent } from '@/core/email/email-sender'
import { renderEmailHtml } from '@/core/email/email-templates'

const NOTICE_LANGUAGE = 'es'
const NOTICE_FOOTER = 'Recibes este aviso porque eres parte de este CRM en HágaleCRM.'

interface NoticeData {
  crmName?: string
  actorName?: string
  leadName?: string
  title?: string
  dueAt?: string
  link: string
}

interface NoticeCopy {
  subject: string
  intro: string
  action: string
}

function noticeEmail({ subject, intro, action }: NoticeCopy, link: string): EmailContent {
  return {
    subject,
    html: renderEmailHtml('message', { language: NOTICE_LANGUAGE, subject, footer: NOTICE_FOOTER }, { intro, action, link }),
    text: `${intro}\n\n${action}: ${link}`,
  }
}

function actorOf(data: NoticeData) {
  return data.actorName || 'Alguien de tu equipo'
}

export { type NoticeData, actorOf, noticeEmail }

import type { ReactElement } from 'react'
import { render, toPlainText } from 'react-email'
import type { EmailContent } from '@/core/email/email-sender'

const PLAIN_TEXT_OPTIONS = { selectors: [{ selector: 'a[href^="tel:"]', format: 'anchor', options: { ignoreHref: true } }] }

async function renderEmail(subject: string, email: ReactElement): Promise<EmailContent> {
  const html = await render(email)
  return { subject, html, text: toPlainText(html, PLAIN_TEXT_OPTIONS) }
}

export { renderEmail }

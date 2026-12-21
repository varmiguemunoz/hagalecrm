import { Logger } from '@nestjs/common'
import { type Email, EmailSender } from '@/core/email/email-sender'

const RESEND_EMAILS_URL = 'https://api.resend.com/emails'

export class ResendEmailSender extends EmailSender {
  private readonly logger = new Logger(ResendEmailSender.name)

  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {
    super()
  }

  async send({ to, subject, html, text, idempotencyKey }: Email) {
    const response = await fetch(RESEND_EMAILS_URL, {
      method: 'POST',
      headers: this.headersFor(idempotencyKey),
      body: JSON.stringify({ from: this.from, to: [to], subject, html, text }),
    })

    if (!response.ok) {
      this.logger.error(`Resend answered ${response.status}: ${await response.text()}`)
      throw new Error('The email could not be sent')
    }
  }

  private headersFor(idempotencyKey: string | undefined) {
    const headers: Record<string, string> = { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' }
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey
    return headers
  }
}

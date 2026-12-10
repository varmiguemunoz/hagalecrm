import { Logger } from '@nestjs/common'
import type { Email, EmailSender } from '@/shared/domain/email-sender'

export class LogEmailSender implements EmailSender {
  private readonly logger = new Logger('Email')

  async send({ to, subject, text }: Email) {
    this.logger.log(`To ${to} · ${subject}\n${text}`)
  }
}

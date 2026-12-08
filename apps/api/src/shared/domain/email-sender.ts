export const EMAIL_SENDER = Symbol('EmailSender')

export interface Email {
  to: string
  subject: string
  html: string
  text: string
  idempotencyKey?: string
}

export interface EmailSender {
  send(email: Email): Promise<void>
}

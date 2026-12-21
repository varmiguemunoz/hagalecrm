export interface Email {
  to: string
  subject: string
  html: string
  text: string
  idempotencyKey?: string
}

export abstract class EmailSender {
  abstract send(email: Email): Promise<void>
}

export interface WhatsappMessage {
  to: string
  text: string
}

export abstract class WhatsappSender {
  abstract send(message: WhatsappMessage): Promise<void>
}

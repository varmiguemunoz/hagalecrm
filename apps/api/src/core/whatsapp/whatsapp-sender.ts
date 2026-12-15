export const WHATSAPP_SENDER = Symbol('WhatsappSender')

export interface WhatsappMessage {
  to: string
  text: string
}

export interface WhatsappSender {
  send(message: WhatsappMessage): Promise<void>
}

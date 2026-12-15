export const WHATSAPP_SENDER = Symbol('WhatsappSender')

export interface Whatsapp {
  id: string
  text: string
}

export interface WhatsappSender {
  send(whatsapp: Whatsapp): Promise<void>
}

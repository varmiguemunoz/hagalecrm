import type { Role } from '@/modules/workspaces'
import type { InvitationLanguage } from '@/modules/team/domain/invitation'
import type { InvitationMessage } from '@/modules/team/ports/invitation-notifier'
import { Inject, Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { EMAIL_SENDER, type Email, type EmailSender } from '@/core/email/email-sender'
import { renderEmailHtml } from '@/core/email/email-templates'
import type { InvitationEmailSender } from '@/modules/team/ports/invitation-email-sender'

const ROLE_NAMES: Record<InvitationLanguage, Record<Role, string>> = {
  es: { owner: 'Dueño', agency_admin: 'Admin de agencia', admin: 'Admin', seller: 'Vendedor' },
  en: { owner: 'Owner', agency_admin: 'Agency admin', admin: 'Admin', seller: 'Seller' },
}

const COPY = {
  es: {
    subject: (organization: string) => `Te invitaron a ${organization} en HágaleCRM`,
    intro: (inviter: string, organization: string, role: string) => `${inviter} te invitó a ${organization} como ${role}.`,
    someone: 'Alguien de tu equipo',
    action: 'Aceptar invitación',
    expiry: 'El enlace vence en 14 días. Si no esperabas este correo, puedes ignorarlo.',
  },
  en: {
    subject: (organization: string) => `You're invited to ${organization} on HágaleCRM`,
    intro: (inviter: string, organization: string, role: string) => `${inviter} invited you to ${organization} as ${role}.`,
    someone: 'Someone on your team',
    action: 'Accept invitation',
    expiry: "The link expires in 14 days. If you weren't expecting this email, you can ignore it.",
  },
}

export function invitationEmail(message: InvitationMessage, frontendUrl: string, idempotencyKey: string): Email {
  const { email, token, organizationName, role, inviterName, language } = message
  const copy = COPY[language]
  const subject = copy.subject(organizationName)
  const link = `${frontendUrl.replace(/\/$/, '')}/invitations/${token}`
  const intro = copy.intro(inviterName ?? copy.someone, organizationName, ROLE_NAMES[language][role])
  return {
    to: email,
    subject,
    html: renderEmailHtml('message', { language, subject, footer: copy.expiry }, { intro, action: copy.action, link }),
    text: `${intro}\n\n${copy.action}: ${link}\n\n${copy.expiry}`,
    idempotencyKey,
  }
}

@Injectable()
export class InvitationMailer implements InvitationEmailSender {
  constructor(@Inject(EMAIL_SENDER) private readonly emailSender: EmailSender) {}

  async send(message: InvitationMessage, idempotencyKey: string) {
    await this.emailSender.send(invitationEmail(message, env.FRONTEND_URL, idempotencyKey))
  }
}

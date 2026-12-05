import type { Role } from '@/modules/organizations/domain/membership'
import type { InvitationLanguage } from '@/modules/team/domain/invitation'
import type { InvitationMessage, InvitationNotifier } from '@/modules/team/domain/invitation-notifier'
import type { EmailSender } from '@/shared/domain/email-sender'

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

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function renderHtml(intro: string, action: string, link: string, expiry: string) {
  return `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#f4efe6;font-family:Montserrat,Arial,sans-serif;color:#1c1a17">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:10px;padding:32px">
<tr><td style="font-size:20px;font-weight:700;padding-bottom:16px">HágaleCRM</td></tr>
<tr><td style="font-size:16px;line-height:1.5;padding-bottom:24px">${escapeHtml(intro)}</td></tr>
<tr><td style="padding-bottom:24px"><a href="${link}" style="display:inline-block;background:#e0782f;color:#1c1a17;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:10px">${action}</a></td></tr>
<tr><td style="font-size:13px;line-height:1.5;color:#5c574f">${expiry}</td></tr>
</table></body></html>`
}

export class EmailInvitationNotifier implements InvitationNotifier {
  constructor(
    private readonly emailSender: EmailSender,
    private readonly frontendUrl: string,
  ) {}

  async notify({ email, token, organizationName, role, inviterName, language }: InvitationMessage) {
    const copy = COPY[language]
    const link = `${this.frontendUrl.replace(/\/$/, '')}/invitations/${token}`
    const intro = copy.intro(inviterName ?? copy.someone, organizationName, ROLE_NAMES[language][role])

    await this.emailSender.send({
      to: email,
      subject: copy.subject(organizationName),
      html: renderHtml(intro, copy.action, link, copy.expiry),
      text: `${intro}\n\n${copy.action}: ${link}\n\n${copy.expiry}`,
    })
  }
}

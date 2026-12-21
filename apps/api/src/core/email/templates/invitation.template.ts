import type { EmailContent } from '@/core/email/email-sender'
import { renderEmailHtml } from '@/core/email/email-templates'

type InvitationLanguage = 'es' | 'en'

interface InvitationData {
  organizationName: string
  role: string
  inviterName: string | null
  language: InvitationLanguage
  link: string
}

const ROLE_NAMES: Record<InvitationLanguage, Record<string, string>> = {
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

function invitationEmail({ organizationName, role, inviterName, language, link }: InvitationData): EmailContent {
  const copy = COPY[language]
  const subject = copy.subject(organizationName)
  const intro = copy.intro(inviterName ?? copy.someone, organizationName, ROLE_NAMES[language][role] ?? role)
  return {
    subject,
    html: renderEmailHtml('message', { language, subject, footer: copy.expiry }, { intro, action: copy.action, link }),
    text: `${intro}\n\n${copy.action}: ${link}\n\n${copy.expiry}`,
  }
}

export { type InvitationData, invitationEmail }

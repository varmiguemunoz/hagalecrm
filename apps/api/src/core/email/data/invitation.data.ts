import { UNKNOWN_ACTOR } from '@/core/email/data/shared.data'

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

function spanishContent({ organizationName, inviterName }: InvitationData, roleName: string) {
  return {
    subject: `Te invitaron a ${organizationName} en HágaleCRM`,
    intro: `${inviterName ?? UNKNOWN_ACTOR} te invitó a ${organizationName} como ${roleName}.`,
    action: 'Aceptar invitación',
    footer: 'El enlace vence en 14 días. Si no esperabas este correo, puedes ignorarlo.',
  }
}

function englishContent({ organizationName, inviterName }: InvitationData, roleName: string) {
  return {
    subject: `You're invited to ${organizationName} on HágaleCRM`,
    intro: `${inviterName ?? 'Someone on your team'} invited you to ${organizationName} as ${roleName}.`,
    action: 'Accept invitation',
    footer: "The link expires in 14 days. If you weren't expecting this email, you can ignore it.",
  }
}

function invitationContent(invitation: InvitationData) {
  const roleName = ROLE_NAMES[invitation.language][invitation.role] ?? invitation.role
  return invitation.language === 'en' ? englishContent(invitation, roleName) : spanishContent(invitation, roleName)
}

export { type InvitationData, invitationContent }

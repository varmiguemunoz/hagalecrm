import type { OrganizationType } from '@/modules/organizations/domain/organization'
import type { Role } from '@/modules/organizations/domain/membership'
import type { InvitationLanguage } from './invitation'

export const INVITATION_NOTIFIER = Symbol('InvitationNotifier')

export interface InvitationMessage {
  email: string
  token: string
  organizationName: string
  organizationType: OrganizationType
  role: Role
  inviterName: string | null
  language: InvitationLanguage
}

export interface InvitationNotifier {
  notify(message: InvitationMessage): Promise<void>
}

export interface InvitationEmailSender {
  send(message: InvitationMessage, idempotencyKey: string): Promise<void>
}

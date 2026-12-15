import type { OrganizationType, Role } from '@/modules/workspaces'
import type { InvitationLanguage } from '@/modules/team/domain/invitation'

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

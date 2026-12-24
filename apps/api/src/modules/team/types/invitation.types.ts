import type { Organization, OrganizationType, Role } from '@/modules/workspaces'

type InvitationLanguage = 'es' | 'en'
type StoredInvitationStatus = 'pending' | 'accepted' | 'revoked'
type InvitationStatus = StoredInvitationStatus | 'expired'
type InvitationOutcome = 'sent' | 'already_member' | 'failed'

interface Invitation {
  id: string
  organizationId: string
  email: string
  role: Role
  status: StoredInvitationStatus
  tokenHash: string
  invitedBy: string
  language: InvitationLanguage
  expiresAt: Date
  createdAt: Date
  acceptedBy: string | null
}

type NewInvitation = Pick<Invitation, 'organizationId' | 'email' | 'role' | 'tokenHash' | 'invitedBy' | 'language' | 'expiresAt'>

interface InvitationMessage {
  organizationId?: string
  email: string
  token: string
  organizationName: string
  organizationType: OrganizationType
  role: Role
  inviterName: string | null
  language: InvitationLanguage
}

interface InviteMemberCommand {
  actorId: string
  organization: Organization
  email: string
  role: Role
  language: InvitationLanguage
}

interface InviteMembersCommand {
  actorId: string
  organization: Organization
  invitations: { email: string; role: Role }[]
  language: InvitationLanguage
}

interface RevokeInvitationCommand {
  actorId: string
  organizationId: string
  invitationId: string
}

export type {
  Invitation,
  InvitationLanguage,
  InvitationMessage,
  InvitationOutcome,
  InvitationStatus,
  InviteMemberCommand,
  InviteMembersCommand,
  NewInvitation,
  RevokeInvitationCommand,
  StoredInvitationStatus,
}

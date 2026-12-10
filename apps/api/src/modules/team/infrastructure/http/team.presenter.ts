import type { InvitationPreview, PendingInvitation, Team } from '@hagalecrm/shared'
import type { TeamInvitationView, TeamMemberView } from '@/modules/team/application/list-team'
import type { Organization } from '@/modules/organizations/domain/organization'
import type { Invitation, InvitationStatus } from '@/modules/team/domain/invitation'

export function toTeam({ members, invitations }: { members: TeamMemberView[]; invitations: TeamInvitationView[] }): Team {
  return {
    members: members.map(({ person, membership }) => ({
      userId: person.id,
      name: person.name,
      email: person.email,
      imageUrl: person.imageUrl,
      role: membership.role,
      source: membership.source,
      joinedAt: membership.joinedAt.toISOString(),
    })),
    invitations: invitations.map(({ invitation, isExpired }) => toPendingInvitation(invitation, isExpired)),
  }
}

export function toPendingInvitation(invitation: Invitation, isExpired: boolean): PendingInvitation {
  return {
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    isExpired,
    expiresAt: invitation.expiresAt.toISOString(),
    createdAt: invitation.createdAt.toISOString(),
  }
}

interface PreviewData {
  invitation: Invitation
  organization: Organization
  inviterName: string | null
  status: InvitationStatus
}

export function toInvitationPreview({ invitation, organization, inviterName, status }: PreviewData): InvitationPreview {
  return {
    organizationName: organization.name,
    organizationType: organization.type,
    role: invitation.role,
    email: invitation.email,
    inviterName,
    status,
  }
}

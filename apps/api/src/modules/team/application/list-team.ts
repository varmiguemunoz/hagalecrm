import type { WorkspaceMember, WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'
import { currentStatus, type Invitation } from '@/modules/team/domain/invitation'
import type { InvitationRepository } from '@/modules/team/domain/invitation.repository'
import type { TeamDirectory, TeamPerson } from '@/modules/team/domain/team-directory'

export interface TeamMemberView {
  person: TeamPerson
  membership: WorkspaceMember
}

export interface TeamInvitationView {
  invitation: Invitation
  isExpired: boolean
}

function unknownPerson(userId: string): TeamPerson {
  return { id: userId, name: null, email: null, imageUrl: null }
}

export class ListTeam {
  constructor(
    private readonly members: WorkspaceMembers,
    private readonly invitations: InvitationRepository,
    private readonly directory: TeamDirectory,
  ) {}

  async execute(organizationId: string) {
    const memberships = await this.members.list(organizationId)
    const people = await this.directory.findPeople(memberships.map((membership) => membership.userId))
    const pending = await this.invitations.listPending(organizationId)
    const now = new Date()

    const members: TeamMemberView[] = memberships.map((membership) => ({
      membership,
      person: people.find((person) => person.id === membership.userId) ?? unknownPerson(membership.userId),
    }))
    const invitations: TeamInvitationView[] = pending.map((invitation) => ({
      invitation,
      isExpired: currentStatus(invitation, now) === 'expired',
    }))

    return { members, invitations }
  }
}

import { Inject, Injectable } from '@nestjs/common'
import { type WorkspaceMember, WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/workspaces'
import { currentStatus, type Invitation } from '@/modules/team/domain/invitation'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { TEAM_DIRECTORY, type TeamDirectory, type TeamPerson } from '@/modules/team/ports/team-directory'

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

@Injectable()
export class ListTeam {
  constructor(
    @Inject(WORKSPACE_MEMBERS) private readonly members: WorkspaceMembers,
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(TEAM_DIRECTORY) private readonly directory: TeamDirectory,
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

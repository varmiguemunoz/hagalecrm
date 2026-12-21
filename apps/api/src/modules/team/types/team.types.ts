import type { Organization, Role, WorkspaceMember } from '@/modules/workspaces'
import type { Invitation } from '@/modules/team/types/invitation.types'

interface TeamPerson {
  id: string
  name: string | null
  email: string | null
  imageUrl: string | null
}

interface TeamMemberView {
  person: TeamPerson
  membership: WorkspaceMember
}

interface TeamInvitationView {
  invitation: Invitation
  isExpired: boolean
}

interface ChangeMemberRoleCommand {
  actorId: string
  organization: Organization
  userId: string
  role: Role
}

interface RemoveMemberCommand {
  actorId: string
  organization: Organization
  userId: string
}

export type { ChangeMemberRoleCommand, RemoveMemberCommand, TeamInvitationView, TeamMemberView, TeamPerson }

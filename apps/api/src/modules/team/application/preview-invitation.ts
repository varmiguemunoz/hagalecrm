import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { currentStatus } from '@/modules/team/domain/invitation'
import type { InvitationTokens } from '@/modules/team/domain/invitation-token'
import type { InvitationRepository } from '@/modules/team/domain/invitation.repository'
import type { TeamDirectory } from '@/modules/team/domain/team-directory'
import { DomainError } from '@/shared/domain/domain-error'

export class PreviewInvitation {
  constructor(
    private readonly invitations: InvitationRepository,
    private readonly tokens: InvitationTokens,
    private readonly organizations: OrganizationRepository,
    private readonly directory: TeamDirectory,
  ) {}

  async execute(token: string) {
    const invitation = await this.invitations.findByTokenHash(this.tokens.hash(token))
    const organization = invitation ? await this.organizations.findById(invitation.organizationId) : null
    if (!invitation || !organization) throw new DomainError('NOT_FOUND', 'Invitation not found')

    const [inviter] = await this.directory.findPeople([invitation.invitedBy])
    return { invitation, organization, inviterName: inviter?.name ?? null, status: currentStatus(invitation, new Date()) }
  }
}

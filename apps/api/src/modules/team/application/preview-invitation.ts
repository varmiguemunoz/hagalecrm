import { Inject, Injectable } from '@nestjs/common'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/workspaces'
import { currentStatus } from '@/modules/team/domain/invitation'
import { INVITATION_TOKENS, type InvitationTokens } from '@/modules/team/ports/invitation-token'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/ports/invitation.repository'
import { TEAM_DIRECTORY, type TeamDirectory } from '@/modules/team/ports/team-directory'
import { DomainError } from '@/core/errors/domain-error'

@Injectable()
export class PreviewInvitation {
  constructor(
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(INVITATION_TOKENS) private readonly tokens: InvitationTokens,
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(TEAM_DIRECTORY) private readonly directory: TeamDirectory,
  ) {}

  async execute(token: string) {
    const invitation = await this.invitations.findByTokenHash(this.tokens.hash(token))
    const organization = invitation ? await this.organizations.findById(invitation.organizationId) : null
    if (!invitation || !organization) throw new DomainError('NOT_FOUND', 'Invitation not found')

    const [inviter] = await this.directory.findPeople([invitation.invitedBy])
    return { invitation, organization, inviterName: inviter?.name ?? null, status: currentStatus(invitation, new Date()) }
  }
}

import {
  type ChangeMemberRole as ChangeRoleBody,
  changeMemberRoleSchema,
  type InviteMember as InviteBody,
  inviteMemberSchema,
  type InviteMembers as InviteManyBody,
  type InviteMembersResult,
  inviteMembersSchema,
  type PendingInvitation,
  type Team,
  inviteMembersResultSchema,
  pendingInvitationSchema,
  teamSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentAgencyAccess, RequirePermission, type AgencyRequestAccess, AgencyRoute } from '@/modules/workspaces'
import { InvitationsService } from '@/modules/team/services/invitations.service'
import { TeamMembersService } from '@/modules/team/services/team-members.service'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toPendingInvitation, toTeam } from '@/modules/team/responses/team.response'

@AgencyRoute()
@RequirePermission('agency:team:manage')
@ApiTags('Agency team')
@Controller('agencies/:agencyId/team')
class AgencyTeamController {
  constructor(
    private readonly members: TeamMembersService,
    private readonly invitations: InvitationsService,
  ) {}

  @ApiContract({ summary: 'List the team and its pending invitations', response: teamSchema })
  @Get()
  async team(@CurrentAgencyAccess() access: AgencyRequestAccess): Promise<Team> {
    return toTeam(await this.members.list(access.organization.id))
  }

  @ApiContract({
    summary: 'Invite a person',
    description: 'The invitation email is sent in the background.',
    response: pendingInvitationSchema,
  })
  @Post('invitations')
  async invite(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Body({ schema: inviteMemberSchema }) body: InviteBody,
  ): Promise<PendingInvitation> {
    const invitation = await this.invitations.invite({ actorId, organization: access.organization, ...body })
    return toPendingInvitation(invitation, false)
  }

  @ApiContract({
    summary: 'Invite several people at once',
    description: 'Each person gets their own result.',
    response: inviteMembersResultSchema,
  })
  @Post('invitations/batch')
  async inviteMany(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Body({ schema: inviteMembersSchema }) body: InviteManyBody,
  ): Promise<InviteMembersResult> {
    return { results: await this.invitations.inviteMany({ actorId, organization: access.organization, ...body }) }
  }

  @ApiContract({ summary: 'Cancel an invitation' })
  @Delete('invitations/:invitationId')
  @HttpCode(204)
  async revoke(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Param('invitationId') invitationId: string,
  ) {
    await this.invitations.revoke({ actorId, organizationId: access.organization.id, invitationId })
  }

  @ApiContract({ summary: 'Change the role of a member' })
  @Patch('members/:userId')
  @HttpCode(204)
  async changeRole(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Param('userId') userId: string,
    @Body({ schema: changeMemberRoleSchema }) body: ChangeRoleBody,
  ) {
    await this.members.changeRole({ actorId, organization: access.organization, userId, role: body.role })
  }

  @ApiContract({ summary: 'Remove a member' })
  @Delete('members/:userId')
  @HttpCode(204)
  async remove(@CurrentUserId() actorId: string, @CurrentAgencyAccess() access: AgencyRequestAccess, @Param('userId') userId: string) {
    await this.members.remove({ actorId, organization: access.organization, userId })
  }
}

export { AgencyTeamController }

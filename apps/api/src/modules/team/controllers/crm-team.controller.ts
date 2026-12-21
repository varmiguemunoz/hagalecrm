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
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { InvitationsService } from '@/modules/team/services/invitations.service'
import { TeamMembersService } from '@/modules/team/services/team-members.service'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toPendingInvitation, toTeam } from '@/modules/team/responses/team.response'

@CrmRoute()
@RequirePermission('crm:users:manage')
@ApiTags('CRM team')
@Controller('crms/:crmId/team')
class CrmTeamController {
  constructor(
    private readonly members: TeamMembersService,
    private readonly invitations: InvitationsService,
  ) {}

  @ApiContract({ summary: 'List the team and its pending invitations', response: teamSchema })
  @Get()
  async team(@CurrentCrmAccess() access: CrmRequestAccess): Promise<Team> {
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
    @CurrentCrmAccess() access: CrmRequestAccess,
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
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: inviteMembersSchema }) body: InviteManyBody,
  ): Promise<InviteMembersResult> {
    return { results: await this.invitations.inviteMany({ actorId, organization: access.organization, ...body }) }
  }

  @ApiContract({ summary: 'Cancel an invitation' })
  @Delete('invitations/:invitationId')
  @HttpCode(204)
  async revoke(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('invitationId') invitationId: string,
  ) {
    await this.invitations.revoke({ actorId, organizationId: access.organization.id, invitationId })
  }

  @ApiContract({ summary: 'Change the role of a member' })
  @Patch('members/:userId')
  @HttpCode(204)
  async changeRole(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('userId') userId: string,
    @Body({ schema: changeMemberRoleSchema }) body: ChangeRoleBody,
  ) {
    await this.members.changeRole({ actorId, organization: access.organization, userId, role: body.role })
  }

  @ApiContract({ summary: 'Remove a member' })
  @Delete('members/:userId')
  @HttpCode(204)
  async remove(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess, @Param('userId') userId: string) {
    await this.members.remove({ actorId, organization: access.organization, userId })
  }
}

export { CrmTeamController }

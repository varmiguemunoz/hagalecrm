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
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common'
import { CurrentAgencyAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { AgencyRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { AgencyRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { ChangeMemberRole } from '@/modules/team/application/change-member-role'
import { InviteMember } from '@/modules/team/application/invite-member'
import { InviteMembers } from '@/modules/team/application/invite-members'
import { ListTeam } from '@/modules/team/application/list-team'
import { RemoveMember } from '@/modules/team/application/remove-member'
import { RevokeInvitation } from '@/modules/team/application/revoke-invitation'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { toPendingInvitation, toTeam } from './team.presenter'

@AgencyRoute()
@RequirePermission('agency:team:manage')
@Controller('agencies/:agencyId/team')
export class AgencyTeamController {
  constructor(
    private readonly listTeam: ListTeam,
    private readonly inviteMember: InviteMember,
    private readonly inviteMembers: InviteMembers,
    private readonly changeMemberRole: ChangeMemberRole,
    private readonly removeMember: RemoveMember,
    private readonly revokeInvitation: RevokeInvitation,
  ) {}

  @Get()
  async team(@CurrentAgencyAccess() access: AgencyRequestAccess): Promise<Team> {
    return toTeam(await this.listTeam.execute(access.organization.id))
  }

  @Post('invitations')
  async invite(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Body({ schema: inviteMemberSchema }) body: InviteBody,
  ): Promise<PendingInvitation> {
    const invitation = await this.inviteMember.execute({ actorId, organization: access.organization, ...body })
    return toPendingInvitation(invitation, false)
  }

  @Post('invitations/batch')
  async inviteMany(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Body({ schema: inviteMembersSchema }) body: InviteManyBody,
  ): Promise<InviteMembersResult> {
    return { results: await this.inviteMembers.execute({ actorId, organization: access.organization, ...body }) }
  }

  @Delete('invitations/:invitationId')
  @HttpCode(204)
  async revoke(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Param('invitationId') invitationId: string,
  ) {
    await this.revokeInvitation.execute({ actorId, organizationId: access.organization.id, invitationId })
  }

  @Patch('members/:userId')
  @HttpCode(204)
  async changeRole(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Param('userId') userId: string,
    @Body({ schema: changeMemberRoleSchema }) body: ChangeRoleBody,
  ) {
    await this.changeMemberRole.execute({ actorId, organization: access.organization, userId, role: body.role })
  }

  @Delete('members/:userId')
  @HttpCode(204)
  async remove(@CurrentUserId() actorId: string, @CurrentAgencyAccess() access: AgencyRequestAccess, @Param('userId') userId: string) {
    await this.removeMember.execute({ actorId, organization: access.organization, userId })
  }
}

import { type InvitationPreview, invitationPreviewSchema, type WorkspaceRef, workspaceRefSchema } from '@hagalecrm/shared'
import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId, Public } from '@/core/http/auth.decorators'
import { toInvitationPreview } from '@/modules/team/responses/team.response'
import { InvitationAcceptanceService } from '@/modules/team/services/invitation-acceptance.service'

@ApiTags('Invitations')
@Controller('invitations/:token')
class InvitationsController {
  constructor(private readonly acceptance: InvitationAcceptanceService) {}

  @Public()
  @ApiContract({ summary: 'See an invitation before accepting it', response: invitationPreviewSchema, isPublic: true })
  @Get()
  async preview(@Param('token') token: string): Promise<InvitationPreview> {
    return toInvitationPreview(await this.acceptance.preview(token))
  }

  @ApiContract({ summary: 'Accept an invitation', response: workspaceRefSchema })
  @Post('accept')
  @HttpCode(200)
  accept(@CurrentUserId() userId: string, @Param('token') token: string): Promise<WorkspaceRef> {
    return this.acceptance.accept(userId, token)
  }
}

export { InvitationsController }

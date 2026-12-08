import { type InvitationPreview, invitationPreviewSchema, type WorkspaceRef, workspaceRefSchema } from '@hagalecrm/shared'
import { Controller, Get, HttpCode, Param, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { AcceptInvitation } from '@/modules/team/application/accept-invitation'
import { PreviewInvitation } from '@/modules/team/application/preview-invitation'
import { CurrentUserId, Public } from '@/shared/infrastructure/http/auth.decorators'
import { toInvitationPreview } from './team.presenter'

@ApiTags('Invitations')
@Controller('invitations/:token')
export class InvitationsController {
  constructor(
    private readonly previewInvitation: PreviewInvitation,
    private readonly acceptInvitation: AcceptInvitation,
  ) {}

  @Public()
  @ApiContract({ summary: 'See an invitation before accepting it', response: invitationPreviewSchema, isPublic: true })
  @Get()
  async preview(@Param('token') token: string): Promise<InvitationPreview> {
    return toInvitationPreview(await this.previewInvitation.execute(token))
  }

  @ApiContract({ summary: 'Accept an invitation', response: workspaceRefSchema })
  @Post('accept')
  @HttpCode(200)
  accept(@CurrentUserId() userId: string, @Param('token') token: string): Promise<WorkspaceRef> {
    return this.acceptInvitation.execute(userId, token)
  }
}
